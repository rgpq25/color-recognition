import { clearMarkerPayload } from "@/api/storage-utils"

export async function clearStoredMarkers() {
  await clearMarkerPayload()
}
