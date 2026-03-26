import { normalizeHexColor } from "@/lib/color-utils"
import { createMarkerId, MarkerRecord } from "@/lib/marker-types"

const STORAGE_KEY = "color-recognition.markers.v1"

type MarkerPayload = {
  version: 1
  markers: MarkerRecord[]
}

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined"
}

function normalizeSpaces(value: string) {
  return value.replace(/\s+/g, " ").trim()
}

function sanitizeMarker(marker: Partial<MarkerRecord>, index: number, now: string): MarkerRecord | null {
  const number = normalizeSpaces(marker.number ?? "").toUpperCase()
  const color = normalizeSpaces(marker.color ?? "")

  if (!number && !color) {
    return null
  }

  return {
    id: marker.id?.trim() || createMarkerId(`stored-${index}`),
    number,
    color,
    hex: normalizeHexColor(marker.hex ?? "#8c8c8c"),
    createdAt: marker.createdAt ?? now,
    updatedAt: now,
  }
}

export async function readMarkerPayload() {
  if (!canUseStorage()) {
    return {
      version: 1,
      markers: [],
    } satisfies MarkerPayload
  }

  const storedValue = window.localStorage.getItem(STORAGE_KEY)

  if (!storedValue) {
    return {
      version: 1,
      markers: [],
    } satisfies MarkerPayload
  }

  try {
    const parsed = JSON.parse(storedValue) as MarkerPayload

    if (!Array.isArray(parsed.markers)) {
      throw new Error("Invalid marker payload")
    }

    const now = new Date().toISOString()

    return {
      version: 1,
      markers: parsed.markers
        .map((marker, index) => sanitizeMarker(marker, index, now))
        .filter((marker): marker is MarkerRecord => Boolean(marker)),
    } satisfies MarkerPayload
  } catch {
    return {
      version: 1,
      markers: [],
    } satisfies MarkerPayload
  }
}

export async function writeMarkerPayload(markers: Partial<MarkerRecord>[]) {
  const now = new Date().toISOString()
  const sanitizedMarkers = markers
    .map((marker, index) => sanitizeMarker(marker, index, now))
    .filter((marker): marker is MarkerRecord => Boolean(marker))

  if (canUseStorage()) {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        markers: sanitizedMarkers,
      } satisfies MarkerPayload)
    )
  }

  return sanitizedMarkers
}

export async function clearMarkerPayload() {
  if (canUseStorage()) {
    window.localStorage.removeItem(STORAGE_KEY)
  }
}
