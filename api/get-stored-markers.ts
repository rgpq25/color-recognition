import { readMarkerPayload } from "@/api/storage-utils"

export async function getStoredMarkers() {
  const payload = await readMarkerPayload()
  return payload.markers
}
