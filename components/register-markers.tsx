import { Loader2, ScanSearch, Sparkles } from "lucide-react"

import { PhotoInput } from "@/components/photo-input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

type RegisterMarkersProps = {
  previewUrl?: string | null
  fileName?: string | null
  hasStoredMarkers: boolean
  isProcessing: boolean
  progress: number
  progressLabel: string
  error?: string | null
  onCancel?: () => void
  onExtract: () => void
  onFileSelected: (file: File) => void | Promise<void>
}

export function RegisterMarkers({
  previewUrl,
  fileName,
  hasStoredMarkers,
  isProcessing,
  progress,
  progressLabel,
  error,
  onCancel,
  onExtract,
  onFileSelected,
}: RegisterMarkersProps) {
  return (
    <div className="grid gap-6">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="rounded-full bg-[#f0683a] px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-white hover:bg-[#f0683a]">
            Marker Library
          </Badge>
          <Badge variant="outline" className="rounded-full border-[#d7c0a0] bg-white/70 text-[#8a5a35]">
            Client-only OCR
          </Badge>
        </div>
        <div className="space-y-3">
          <h1 className="font-heading text-4xl leading-tight text-[#2f1c10] sm:text-5xl">
            Snap your marker box, then confirm every color before saving it.
          </h1>
          <p className="max-w-3xl text-base leading-7 text-[#704b37] sm:text-lg">
            This MVP stores your marker numbers and colors in local storage on this device, so you can later match a new photo against your personal set.
          </p>
        </div>
      </div>

      <PhotoInput
        description="Aim for a photo where the marker number and color name are readable. You can retake it before anything is saved."
        fileName={fileName}
        helperText="Tip: lay the box on a flat surface, avoid strong glare, and keep the label rows as straight as possible."
        onFileSelected={onFileSelected}
        previewUrl={previewUrl}
        title={hasStoredMarkers ? "Replace your saved marker library" : "Create your marker library"}
      />

      <Card className="border-[#edd7be] bg-[linear-gradient(135deg,rgba(255,247,237,0.95),rgba(255,241,230,0.85))] shadow-lg shadow-orange-950/5">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#8a4d2f]">
              <Sparkles className="size-4" />
              <span className="text-sm font-medium">The extraction step stays on your device.</span>
            </div>
            <p className="text-sm leading-6 text-[#744e39]">
              The app reads the picture, suggests marker rows, and lets you correct anything before it becomes your saved palette.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:items-end">
            <Button
              className="h-11 rounded-full bg-[#2f7f79] px-5 text-white hover:bg-[#266964]"
              disabled={!previewUrl || isProcessing}
              onClick={onExtract}
              size="lg"
              type="button"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Extracting markers
                </>
              ) : (
                <>
                  <ScanSearch className="size-4" />
                  Extract markers from photo
                </>
              )}
            </Button>
            {onCancel ? (
              <Button onClick={onCancel} type="button" variant="ghost">
                Keep my current saved colors
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {isProcessing ? (
        <Card className="border-[#d7c0a0] bg-white/85">
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center justify-between gap-3 text-sm text-[#744e39]">
              <span>{progressLabel || "Reading your marker labels"}</span>
              <span>{Math.round(progress * 100)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#f1dfcf]">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,#f0683a,#ef9f52)] transition-all"
                style={{ width: `${Math.max(progress * 100, 6)}%` }}
              />
            </div>
          </CardContent>
        </Card>
      ) : null}

      {error ? (
        <Card className="border-[#f0c2b1] bg-[#fff1ec] text-[#8d3921]">
          <CardContent className="p-4 text-sm leading-6">{error}</CardContent>
        </Card>
      ) : null}
    </div>
  )
}
