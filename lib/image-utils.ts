import { clampNumber, describeColor, rgbToHex } from "@/lib/color-utils"
import { ColorSample } from "@/lib/marker-types"

type SampleRegion = {
  x: number
  y: number
  width: number
  height: number
}

type Bucket = {
  totalR: number
  totalG: number
  totalB: number
  count: number
  weight: number
}

export async function readFileAsDataUrl(file: File) {
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error("Unable to read image"))
    reader.readAsDataURL(file)
  })
}

export async function loadImage(source: string) {
  return await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Unable to load image"))
    image.src = source
  })
}

export function createScaledCanvas(image: HTMLImageElement, maxSize = 1800) {
  const scale = Math.min(1, maxSize / Math.max(image.width, image.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))

  const context = canvas.getContext("2d")

  if (!context) {
    throw new Error("Canvas is not available in this browser")
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height)

  return canvas
}

function getPixelBuckets(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  region?: SampleRegion
) {
  const bucketMap = new Map<string, Bucket>()
  const xStart = region ? clampNumber(Math.floor(region.x), 0, width - 1) : 0
  const yStart = region ? clampNumber(Math.floor(region.y), 0, height - 1) : 0
  const xEnd = region
    ? clampNumber(Math.ceil(region.x + region.width), xStart + 1, width)
    : width
  const yEnd = region
    ? clampNumber(Math.ceil(region.y + region.height), yStart + 1, height)
    : height
  const step = Math.max(2, Math.floor(Math.max(xEnd - xStart, yEnd - yStart) / 120))

  for (let y = yStart; y < yEnd; y += step) {
    for (let x = xStart; x < xEnd; x += step) {
      const index = (y * width + x) * 4
      const r = data[index]
      const g = data[index + 1]
      const b = data[index + 2]
      const alpha = data[index + 3]

      if (alpha < 32) {
        continue
      }

      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      const chroma = max - min
      const lightness = (max + min) / 510
      const saturation = max === 0 ? 0 : chroma / max
      const weight = saturation * 1.8 + (1 - Math.abs(lightness - 0.55))
      const key = `${Math.round(r / 24)}-${Math.round(g / 24)}-${Math.round(b / 24)}`
      const bucket = bucketMap.get(key) ?? {
        totalR: 0,
        totalG: 0,
        totalB: 0,
        count: 0,
        weight: 0,
      }

      bucket.totalR += r
      bucket.totalG += g
      bucket.totalB += b
      bucket.count += 1
      bucket.weight += weight

      bucketMap.set(key, bucket)
    }
  }

  return bucketMap
}

function getAverageRgb(data: Uint8ClampedArray, width: number, height: number, region?: SampleRegion) {
  const xStart = region ? clampNumber(Math.floor(region.x), 0, width - 1) : 0
  const yStart = region ? clampNumber(Math.floor(region.y), 0, height - 1) : 0
  const xEnd = region
    ? clampNumber(Math.ceil(region.x + region.width), xStart + 1, width)
    : width
  const yEnd = region
    ? clampNumber(Math.ceil(region.y + region.height), yStart + 1, height)
    : height
  const step = Math.max(2, Math.floor(Math.max(xEnd - xStart, yEnd - yStart) / 90))

  let totalR = 0
  let totalG = 0
  let totalB = 0
  let count = 0

  for (let y = yStart; y < yEnd; y += step) {
    for (let x = xStart; x < xEnd; x += step) {
      const index = (y * width + x) * 4
      totalR += data[index]
      totalG += data[index + 1]
      totalB += data[index + 2]
      count += 1
    }
  }

  return {
    r: Math.round(totalR / Math.max(count, 1)),
    g: Math.round(totalG / Math.max(count, 1)),
    b: Math.round(totalB / Math.max(count, 1)),
  }
}

function createColorSample(rgb: { r: number; g: number; b: number }): ColorSample {
  const hex = rgbToHex(rgb)

  return {
    hex,
    rgb,
    label: describeColor(rgb),
  }
}

export function sampleDominantColorFromCanvas(canvas: HTMLCanvasElement, region?: SampleRegion) {
  const context = canvas.getContext("2d")

  if (!context) {
    throw new Error("Canvas is not available in this browser")
  }

  const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height)
  const buckets = Array.from(getPixelBuckets(data, width, height, region).values()).sort(
    (left, right) => right.weight - left.weight
  )

  if (buckets.length > 0) {
    const winner = buckets[0]

    return createColorSample({
      r: winner.totalR / winner.count,
      g: winner.totalG / winner.count,
      b: winner.totalB / winner.count,
    })
  }

  return createColorSample(getAverageRgb(data, width, height, region))
}

export async function sampleFocusColorFromImage(source: string) {
  const image = await loadImage(source)
  const canvas = createScaledCanvas(image, 1000)

  return sampleDominantColorFromCanvas(canvas, {
    x: canvas.width * 0.18,
    y: canvas.height * 0.18,
    width: canvas.width * 0.64,
    height: canvas.height * 0.64,
  })
}
