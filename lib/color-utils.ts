import { MarkerMatch, MarkerRecord } from "@/lib/marker-types"

export type RgbColor = {
  r: number
  g: number
  b: number
}

type LabColor = {
  l: number
  a: number
  b: number
}

export function clampNumber(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export function normalizeHexColor(input: string, fallback = "#8c8c8c") {
  const cleaned = input.trim().replace(/[^a-fA-F0-9]/g, "")

  if (cleaned.length === 3) {
    return `#${cleaned
      .split("")
      .map((part) => `${part}${part}`)
      .join("")
      .toUpperCase()}`
  }

  if (cleaned.length === 6) {
    return `#${cleaned.toUpperCase()}`
  }

  return fallback.toUpperCase()
}

export function rgbToHex({ r, g, b }: RgbColor) {
  return `#${[r, g, b]
    .map((value) => clampNumber(Math.round(value), 0, 255).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`
}

export function hexToRgb(hex: string): RgbColor {
  const normalized = normalizeHexColor(hex)
  const value = normalized.slice(1)

  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  }
}

export function rgbToHsl({ r, g, b }: RgbColor) {
  const red = r / 255
  const green = g / 255
  const blue = b / 255
  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const lightness = (max + min) / 2

  if (max === min) {
    return { h: 0, s: 0, l: lightness }
  }

  const delta = max - min
  const saturation =
    lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min)

  let hue = 0

  switch (max) {
    case red:
      hue = (green - blue) / delta + (green < blue ? 6 : 0)
      break
    case green:
      hue = (blue - red) / delta + 2
      break
    default:
      hue = (red - green) / delta + 4
      break
  }

  return {
    h: Math.round(hue * 60),
    s: saturation,
    l: lightness,
  }
}

function srgbToLinear(channel: number) {
  const normalized = channel / 255
  return normalized <= 0.04045
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4
}

function rgbToLab(rgb: RgbColor): LabColor {
  const r = srgbToLinear(rgb.r)
  const g = srgbToLinear(rgb.g)
  const b = srgbToLinear(rgb.b)

  const x = r * 0.4124564 + g * 0.3575761 + b * 0.1804375
  const y = r * 0.2126729 + g * 0.7151522 + b * 0.072175
  const z = r * 0.0193339 + g * 0.119192 + b * 0.9503041

  const xRef = 0.95047
  const yRef = 1
  const zRef = 1.08883

  const transform = (value: number) =>
    value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116

  const fx = transform(x / xRef)
  const fy = transform(y / yRef)
  const fz = transform(z / zRef)

  return {
    l: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  }
}

export function getColorDistance(first: string | RgbColor, second: string | RgbColor) {
  const firstLab = rgbToLab(typeof first === "string" ? hexToRgb(first) : first)
  const secondLab = rgbToLab(typeof second === "string" ? hexToRgb(second) : second)

  return Math.sqrt(
    (firstLab.l - secondLab.l) ** 2 +
      (firstLab.a - secondLab.a) ** 2 +
      (firstLab.b - secondLab.b) ** 2
  )
}

export function getSimilarityScore(distance: number) {
  const similarity = 100 * Math.exp(-distance / 24)
  return Math.round(clampNumber(similarity, 0, 100))
}

export function buildMarkerMatches(sampleHex: string, markers: MarkerRecord[]): MarkerMatch[] {
  const normalizedSample = normalizeHexColor(sampleHex)

  return markers
    .map((marker) => {
      const distance = getColorDistance(normalizedSample, marker.hex)

      return {
        marker,
        distance,
        similarity: getSimilarityScore(distance),
      }
    })
    .sort((left, right) => {
      if (right.similarity === left.similarity) {
        return left.distance - right.distance
      }

      return right.similarity - left.similarity
    })
}

export function describeColor(color: string | RgbColor) {
  const rgb = typeof color === "string" ? hexToRgb(color) : color
  const { h, s, l } = rgbToHsl(rgb)

  if (s < 0.08) {
    if (l < 0.12) {
      return "Ink Black"
    }

    if (l < 0.35) {
      return "Graphite Gray"
    }

    if (l < 0.72) {
      return "Stone Gray"
    }

    return "Soft Ivory"
  }

  const tone =
    l < 0.24
      ? "Deep"
      : l > 0.76
        ? "Light"
        : s < 0.28
          ? "Dusty"
          : s > 0.7
            ? "Bright"
            : "Rich"

  const hue =
    h < 15 || h >= 345
      ? "Red"
      : h < 40
        ? "Orange"
        : h < 65
          ? "Yellow"
          : h < 95
            ? "Lime"
            : h < 150
              ? "Green"
              : h < 185
                ? "Teal"
                : h < 235
                  ? "Blue"
                  : h < 280
                    ? "Violet"
                    : h < 320
                      ? "Magenta"
                      : "Rose"

  return `${tone} ${hue}`
}

export function formatConfidence(value: number) {
  return `${Math.round(clampNumber(value, 0, 100))}%`
}
