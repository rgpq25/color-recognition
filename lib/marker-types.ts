export type MarkerRecord = {
  id: string
  number: string
  color: string
  hex: string
  createdAt: string
  updatedAt: string
}

export type MarkerDraft = {
  id: string
  number: string
  color: string
  hex: string
  confidence: number
  rawText: string
}

export type OcrProgress = {
  status: string
  progress: number
}

export type ColorSample = {
  hex: string
  rgb: {
    r: number
    g: number
    b: number
  }
  label: string
}

export type MarkerMatch = {
  marker: MarkerRecord
  similarity: number
  distance: number
}

export function createMarkerId(seed = "marker") {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }

  return `${seed}-${Math.random().toString(36).slice(2, 10)}`
}
