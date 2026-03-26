import { describeColor, normalizeHexColor } from "@/lib/color-utils"
import {
  createScaledCanvas,
  loadImage,
  readFileAsDataUrl,
  sampleDominantColorFromCanvas,
} from "@/lib/image-utils"
import { clampNumber } from "@/lib/color-utils"
import { createMarkerId, MarkerDraft, OcrProgress } from "@/lib/marker-types"

type Bbox = {
  x0: number
  y0: number
  x1: number
  y1: number
}

type TesseractWord = {
  text: string
  confidence: number
  bbox: Bbox
}

type TesseractLine = {
  text: string
  confidence: number
  bbox: Bbox
  words?: TesseractWord[]
}

type TesseractParagraph = {
  lines?: TesseractLine[]
}

type TesseractBlock = {
  paragraphs?: TesseractParagraph[]
}

type TesseractPage = {
  text: string
  blocks?: TesseractBlock[] | null
}

type ExtractionOutput = {
  markers: MarkerDraft[]
  previewUrl: string
  rawText: string
}

const numberTokenPattern = /^(?=.*\d)[A-Za-z0-9#/_-]{1,12}$/
const ignoredTokens = new Set(["NO", "NO.", "N0", "N.", "MARKER", "CODE", "COLOR", "COLOUR"])

function normalizeSpaces(value: string) {
  return value.replace(/\s+/g, " ").trim()
}

function normalizeMarkerNumber(value: string) {
  return normalizeSpaces(value).replace(/^[#\-/.]+|[#\-/.]+$/g, "").toUpperCase()
}

function looksLikeMarkerNumber(token: string) {
  const cleaned = token.replace(/^[^A-Za-z0-9#]+|[^A-Za-z0-9]+$/g, "")
  const normalized = cleaned.toUpperCase()

  if (!numberTokenPattern.test(normalized)) {
    return false
  }

  return !ignoredTokens.has(normalized)
}

function getFlattenedLines(blocks: TesseractBlock[] | null | undefined) {
  if (!blocks) {
    return []
  }

  return blocks.flatMap((block) =>
    (block.paragraphs ?? []).flatMap((paragraph) => paragraph.lines ?? [])
  )
}

function getCandidateWords(lines: TesseractLine[]) {
  return lines
    .flatMap((line) => line.words ?? [])
    .filter((word) => looksLikeMarkerNumber(word.text))
    .filter((word) => word.confidence >= 20)
    .sort((left, right) => {
      const verticalGap = Math.abs(left.bbox.y0 - right.bbox.y0)

      if (verticalGap <= 12) {
        return left.bbox.x0 - right.bbox.x0
      }

      return left.bbox.y0 - right.bbox.y0
    })
}

function getSwatchSampleRegion(canvas: HTMLCanvasElement, bbox: Bbox) {
  const wordWidth = bbox.x1 - bbox.x0
  const wordHeight = bbox.y1 - bbox.y0
  const centerX = (bbox.x0 + bbox.x1) / 2
  const sampleWidth = clampNumber(
    Math.max(wordWidth * 1.85, canvas.width * 0.026),
    24,
    canvas.width * 0.12
  )
  const sampleHeight = clampNumber(
    Math.max(wordHeight * 3.6, sampleWidth * 1.3),
    30,
    canvas.height * 0.14
  )
  const topGap = Math.max(4, wordHeight * 0.4)

  return {
    x: clampNumber(centerX - sampleWidth / 2, 0, Math.max(canvas.width - sampleWidth, 0)),
    y: clampNumber(bbox.y0 - sampleHeight - topGap, 0, Math.max(canvas.height - sampleHeight, 0)),
    width: sampleWidth,
    height: sampleHeight,
  }
}

function createMarkerDraft(word: TesseractWord, canvas: HTMLCanvasElement): MarkerDraft {
  const number = normalizeMarkerNumber(word.text)
  const sample = sampleDominantColorFromCanvas(canvas, getSwatchSampleRegion(canvas, word.bbox))

  return {
    id: createMarkerId(number.toLowerCase()),
    number,
    color: describeColor(sample.hex),
    hex: normalizeHexColor(sample.hex),
    confidence: Math.round(word.confidence),
    rawText: normalizeSpaces(word.text),
  }
}

function dedupeMarkers(markers: MarkerDraft[]) {
  const byNumber = new Map<string, MarkerDraft>()

  for (const marker of markers) {
    const existingMarker = byNumber.get(marker.number)

    if (!existingMarker || marker.confidence > existingMarker.confidence) {
      byNumber.set(marker.number, marker)
    }
  }

  return Array.from(byNumber.values())
}

export async function extractMarkersFromPhoto(
  file: File,
  onProgress?: (progress: OcrProgress) => void
): Promise<ExtractionOutput> {
  onProgress?.({ status: "Preparing photo", progress: 0.05 })

  const previewUrl = await readFileAsDataUrl(file)
  const image = await loadImage(previewUrl)
  const canvas = createScaledCanvas(image, 2200)

  onProgress?.({ status: "Loading OCR engine", progress: 0.12 })

  const { createWorker, PSM } = await import("tesseract.js")
  const worker = await createWorker("eng", 1, {
    logger: (message) => {
      onProgress?.({
        status: message.status.replace(/_/g, " "),
        progress: 0.12 + message.progress * 0.78,
      })
    },
  })

  try {
    await worker.setParameters({
      tessedit_pageseg_mode: PSM.SPARSE_TEXT,
      preserve_interword_spaces: "1",
      tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#/_- ",
      user_defined_dpi: "300",
    })

    const result = await worker.recognize(canvas, {}, { blocks: true })
    const page = result.data as TesseractPage
    const lines = getFlattenedLines(page.blocks)
    const candidateWords = getCandidateWords(lines)
    const markers = dedupeMarkers(candidateWords.map((word) => createMarkerDraft(word, canvas)))

    onProgress?.({ status: `Found ${markers.length} possible markers`, progress: 1 })

    return {
      markers,
      previewUrl,
      rawText: page.text,
    }
  } finally {
    await worker.terminate()
  }
}
