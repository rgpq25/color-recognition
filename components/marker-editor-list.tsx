import { Trash2 } from "lucide-react"

import { ColorSwatch } from "@/components/color-swatch"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { normalizeHexColor } from "@/lib/color-utils"

type EditableMarker = {
  id: string
  number: string
  color: string
  hex: string
  confidence?: number
  rawText?: string
}

type MarkerEditorListProps = {
  markers: EditableMarker[]
  emptyMessage: string
  showConfidence?: boolean
  onUpdate: (
    markerId: string,
    field: "number" | "color" | "hex",
    value: string
  ) => void
  onRemove: (markerId: string) => void
}

export function MarkerEditorList({
  markers,
  emptyMessage,
  showConfidence,
  onUpdate,
  onRemove,
}: MarkerEditorListProps) {
  if (markers.length === 0) {
    return (
      <Card className="border-dashed border-[#d7c0a0] bg-[#fffaf6]">
        <CardContent className="py-8 text-center text-sm leading-6 text-[#815a45]">
          {emptyMessage}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-3">
      {markers.map((marker, index) => (
        <Card key={marker.id} className="border-white/70 bg-white/85 shadow-sm shadow-orange-950/5">
          <CardContent className="grid gap-4 p-4 md:grid-cols-[auto_1fr_auto] md:items-start">
            <div className="space-y-3">
              <ColorSwatch
                className="size-[4.5rem] min-h-[4.5rem] min-w-[4.5rem] rounded-[22px]"
                hex={marker.hex}
                label={marker.color || marker.hex}
              />
              <input
                aria-label={`Choose color for marker ${index + 1}`}
                className="h-10 w-[4.5rem] cursor-pointer rounded-xl border border-[#dfc9b0] bg-transparent p-1"
                onChange={(event) => onUpdate(marker.id, "hex", event.target.value)}
                type="color"
                value={normalizeHexColor(marker.hex)}
              />
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#8a5a35]">
                {normalizeHexColor(marker.hex)}
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`${marker.id}-number`} className="text-[#5d3824]">
                  Marker number
                </Label>
                <Input
                  id={`${marker.id}-number`}
                  onChange={(event) => onUpdate(marker.id, "number", event.target.value)}
                  placeholder="e.g. 120 or YR23"
                  value={marker.number}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${marker.id}-color`} className="text-[#5d3824]">
                  Color name
                </Label>
                <Input
                  id={`${marker.id}-color`}
                  onChange={(event) => onUpdate(marker.id, "color", event.target.value)}
                  placeholder="e.g. Soft Coral"
                  value={marker.color}
                />
              </div>
              {(showConfidence || marker.rawText) && (
                <div className="flex flex-wrap items-center gap-2 md:col-span-2">
                  {showConfidence && typeof marker.confidence === "number" ? (
                    <Badge
                      variant="outline"
                      className="rounded-full border-[#d7c0a0] bg-[#fff7ed] text-[#8b5a35]"
                    >
                      OCR {marker.confidence}%
                    </Badge>
                  ) : null}
                  {marker.rawText ? (
                    <Badge variant="outline" className="rounded-full border-[#ece2d7] bg-white text-[#7b5a48]">
                      Raw: {marker.rawText}
                    </Badge>
                  ) : null}
                </div>
              )}
            </div>

            <Button
              aria-label={`Remove marker ${index + 1}`}
              className="justify-self-start text-[#8f5d43] hover:text-[#b4421f] md:justify-self-end"
              onClick={() => onRemove(marker.id)}
              size="icon"
              type="button"
              variant="ghost"
            >
              <Trash2 className="size-4" />
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
