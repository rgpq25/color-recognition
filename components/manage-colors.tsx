import { useEffect, useMemo, useState } from "react"
import { LibraryBig, Plus, RefreshCcw, Save, Trash } from "lucide-react"

import { MarkerEditorList } from "@/components/marker-editor-list"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { createMarkerId, MarkerRecord } from "@/lib/marker-types"

type ManageColorsProps = {
  markers: MarkerRecord[]
  onClearLibrary: () => Promise<void>
  onReplaceWithPhoto: () => void
  onSave: (markers: MarkerRecord[]) => Promise<void>
}

export function ManageColors({
  markers,
  onClearLibrary,
  onReplaceWithPhoto,
  onSave,
}: ManageColorsProps) {
  const [draftMarkers, setDraftMarkers] = useState<MarkerRecord[]>(markers)
  const [isSaving, setIsSaving] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)

  useEffect(() => {
    setDraftMarkers(markers)
  }, [markers])

  const validMarkerCount = useMemo(
    () =>
      draftMarkers.filter((marker) => marker.number.trim() && marker.color.trim()).length,
    [draftMarkers]
  )

  function updateMarker(markerId: string, field: "number" | "color" | "hex", value: string) {
    setDraftMarkers((currentMarkers) =>
      currentMarkers.map((marker) =>
        marker.id === markerId ? { ...marker, [field]: value } : marker
      )
    )
    setFeedback(null)
  }

  function removeMarker(markerId: string) {
    setDraftMarkers((currentMarkers) =>
      currentMarkers.filter((marker) => marker.id !== markerId)
    )
    setFeedback(null)
  }

  function addMarker() {
    const now = new Date().toISOString()

    setDraftMarkers((currentMarkers) => [
      ...currentMarkers,
      {
        id: createMarkerId("manual"),
        number: "",
        color: "",
        hex: "#C9A97A",
        createdAt: now,
        updatedAt: now,
      },
    ])
    setFeedback(null)
  }

  async function handleSave() {
    setIsSaving(true)
    setFeedback(null)

    try {
      await onSave(draftMarkers)
      setFeedback("Saved to local storage on this device.")
    } finally {
      setIsSaving(false)
    }
  }

  async function handleClearLibrary() {
    const confirmed = window.confirm(
      "Clear your saved marker library from this device and go back to the setup screen?"
    )

    if (!confirmed) {
      return
    }

    await onClearLibrary()
  }

  return (
    <div className="grid gap-4">
      <Card className="border-white/70 bg-white/85 shadow-lg shadow-orange-950/5">
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="rounded-full bg-[#2f7f79] px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-white hover:bg-[#2f7f79]">
              Manage Colors
            </Badge>
            <Badge variant="outline" className="rounded-full border-[#d7c0a0] bg-[#fff7ed] text-[#8a5a35]">
              {validMarkerCount} complete markers
            </Badge>
          </div>
          <div className="space-y-1">
            <CardTitle className="text-2xl text-[#2f1c10]">Edit your saved marker library</CardTitle>
            <CardDescription className="text-sm leading-6 text-[#744e39]">
              Adjust numbers, rename colors, change swatches manually, or replace the whole set with a fresh photo.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button onClick={addMarker} type="button" variant="secondary">
            <Plus className="size-4" />
            Add marker
          </Button>
          <Button onClick={onReplaceWithPhoto} type="button" variant="outline">
            <RefreshCcw className="size-4" />
            Take another picture
          </Button>
          <Button
            className="bg-[#f0683a] text-white hover:bg-[#d95d32]"
            disabled={isSaving || validMarkerCount === 0}
            onClick={handleSave}
            type="button"
          >
            <Save className="size-4" />
            {isSaving ? "Saving" : "Save changes"}
          </Button>
          <Button onClick={handleClearLibrary} type="button" variant="destructive">
            <Trash className="size-4" />
            Clear library
          </Button>
        </CardContent>
      </Card>

      {feedback ? (
        <Card className="border-[#bfe2d8] bg-[#eefaf7] text-[#1f675b]">
          <CardContent className="flex items-center gap-2 p-4 text-sm">
            <LibraryBig className="size-4" />
            {feedback}
          </CardContent>
        </Card>
      ) : null}

      <MarkerEditorList
        emptyMessage="No markers are saved yet. Add one manually or scan your box again."
        markers={draftMarkers}
        onRemove={removeMarker}
        onUpdate={updateMarker}
      />
    </div>
  )
}
