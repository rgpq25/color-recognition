import { writeMarkerPayload } from "@/api/storage-utils"
import { MarkerRecord } from "@/lib/marker-types"

export async function replaceStoredMarkers(markers: Partial<MarkerRecord>[]) {
  return await writeMarkerPayload(markers)
}
