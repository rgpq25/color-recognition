import Image from "next/image"
import { CheckCheck, RotateCcw, Plus } from "lucide-react"

import { MarkerEditorList } from "@/components/marker-editor-list"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { MarkerDraft } from "@/lib/marker-types"

type ReviewMarkersProps = {
  markers: MarkerDraft[]
  photoPreviewUrl?: string | null
  rawText: string
  isSaving: boolean
  replacingExistingMarkers: boolean
  onAddMarker: () => void
  onConfirm: () => void
  onRetakePhoto: () => void
  onRemoveMarker: (markerId: string) => void
  onUpdateMarker: (
    markerId: string,
    field: "number" | "color" | "hex",
    value: string
  ) => void
}

export function ReviewMarkers({
  markers,
  photoPreviewUrl,
  rawText,
  isSaving,
  replacingExistingMarkers,
  onAddMarker,
  onConfirm,
  onRetakePhoto,
  onRemoveMarker,
  onUpdateMarker,
}: ReviewMarkersProps) {
  const completeMarkerCount = markers.filter(
    (marker) => marker.number.trim() && marker.color.trim()
  ).length

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Card className="border-white/70 bg-white/85 shadow-lg shadow-orange-950/5 backdrop-blur-sm">
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="rounded-full bg-[#2f7f79] px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-white hover:bg-[#2f7f79]">
              Review Step
            </Badge>
            <Badge variant="outline" className="rounded-full border-[#d7c0a0] bg-[#fff7ed] text-[#8a5a35]">
              {completeMarkerCount} ready to save
            </Badge>
          </div>
          <div className="space-y-1">
            <CardTitle className="text-2xl text-[#2f1c10]">Check the extracted marker list</CardTitle>
            <CardDescription className="text-sm leading-6 text-[#744e39]">
              Fix any OCR mistakes, tweak the sampled swatches, and confirm when the numbers and colors match your box.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="overflow-hidden rounded-[28px] border border-[#ead8c5] bg-[#fff8f1] p-2 shadow-inner shadow-orange-950/5">
            {photoPreviewUrl ? (
              <div className="relative min-h-72 w-full overflow-hidden rounded-[22px]">
                <Image
                  alt="Marker box preview"
                  className="object-cover"
                  fill
                  sizes="(min-width: 1280px) 28rem, 100vw"
                  src={photoPreviewUrl}
                  unoptimized
                />
              </div>
            ) : null}
          </div>
          <Separator className="bg-[#ead8c5]" />
          <div className="flex flex-wrap gap-3">
            <Button onClick={onRetakePhoto} type="button" variant="outline">
              <RotateCcw className="size-4" />
              Take photo again
            </Button>
            <Button onClick={onAddMarker} type="button" variant="secondary">
              <Plus className="size-4" />
              Add marker manually
            </Button>
            <Button
              className="bg-[#f0683a] text-white hover:bg-[#d95d32]"
              disabled={completeMarkerCount === 0 || isSaving}
              onClick={onConfirm}
              type="button"
            >
              <CheckCheck className="size-4" />
              {replacingExistingMarkers ? "Replace saved library" : "Confirm and save"}
            </Button>
          </div>
          <details className="rounded-2xl border border-[#ecdccf] bg-[#fffaf6] p-4 text-sm text-[#764f3a]">
            <summary className="cursor-pointer font-medium text-[#5f3926]">
              Show raw OCR text
            </summary>
            <pre className="mt-3 whitespace-pre-wrap font-mono text-xs leading-6 text-[#8a664f]">
              {rawText || "No OCR text was detected from the photo."}
            </pre>
          </details>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl text-[#2f1c10]">Editable marker rows</h2>
            <p className="text-sm leading-6 text-[#744e39]">
              Keep the number and color filled in for every marker you want saved on this device.
            </p>
          </div>
        </div>
        <MarkerEditorList
          emptyMessage="No marker rows were detected from the photo. Add a few rows manually or retake the photo with clearer labels."
          markers={markers}
          onRemove={onRemoveMarker}
          onUpdate={onUpdateMarker}
          showConfidence
        />
      </div>
    </div>
  )
}
