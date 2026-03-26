"use client"

import { useEffect, useState } from "react"
import { BookOpenText, Palette, PencilRuler } from "lucide-react"

import { clearStoredMarkers } from "@/api/clear-stored-markers"
import { getStoredMarkers } from "@/api/get-stored-markers"
import { replaceStoredMarkers } from "@/api/replace-stored-markers"
import { FindColorMatch } from "@/components/find-color-match"
import { ManageColors } from "@/components/manage-colors"
import { RegisterMarkers } from "@/components/register-markers"
import { ReviewMarkers } from "@/components/review-markers"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { extractMarkersFromPhoto } from "@/lib/extract-markers"
import { readFileAsDataUrl } from "@/lib/image-utils"
import { createMarkerId, MarkerDraft, MarkerRecord, OcrProgress } from "@/lib/marker-types"

type AppScreen = "loading" | "register" | "review" | "ready"

type RegistrationPhoto = {
  file: File
  previewUrl: string
  fileName: string
}

const defaultProgress: OcrProgress = {
  status: "",
  progress: 0,
}

export function MarkerMatcherApp() {
  const [screen, setScreen] = useState<AppScreen>("loading")
  const [markers, setMarkers] = useState<MarkerRecord[]>([])
  const [draftMarkers, setDraftMarkers] = useState<MarkerDraft[]>([])
  const [registrationPhoto, setRegistrationPhoto] = useState<RegistrationPhoto | null>(null)
  const [rawText, setRawText] = useState("")
  const [isExtracting, setIsExtracting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [progress, setProgress] = useState<OcrProgress>(defaultProgress)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    async function loadStoredMarkers() {
      const storedMarkers = await getStoredMarkers()

      if (!isMounted) {
        return
      }

      setMarkers(storedMarkers)
      setScreen(storedMarkers.length > 0 ? "ready" : "register")
    }

    void loadStoredMarkers()

    return () => {
      isMounted = false
    }
  }, [])

  async function handleRegistrationFileSelected(file: File) {
    setError(null)
    setDraftMarkers([])
    setRawText("")
    setProgress(defaultProgress)
    setRegistrationPhoto({
      file,
      previewUrl: await readFileAsDataUrl(file),
      fileName: file.name,
    })
  }

  async function handleExtractMarkers() {
    if (!registrationPhoto) {
      return
    }

    setIsExtracting(true)
    setError(null)
    setProgress({ status: "Preparing photo", progress: 0.05 })

    try {
      const extracted = await extractMarkersFromPhoto(registrationPhoto.file, setProgress)

      setDraftMarkers(extracted.markers)
      setRawText(extracted.rawText)
      setRegistrationPhoto((currentPhoto) =>
        currentPhoto
          ? {
              ...currentPhoto,
              previewUrl: extracted.previewUrl,
            }
          : currentPhoto
      )
      setScreen("review")
    } catch {
      setError(
        "The app could not read that photo well enough. Try again with straighter framing, better light, or clearer labels."
      )
    } finally {
      setIsExtracting(false)
    }
  }

  function updateDraftMarker(
    markerId: string,
    field: "number" | "color" | "hex",
    value: string
  ) {
    setDraftMarkers((currentMarkers) =>
      currentMarkers.map((marker) =>
        marker.id === markerId ? { ...marker, [field]: value } : marker
      )
    )
  }

  function removeDraftMarker(markerId: string) {
    setDraftMarkers((currentMarkers) =>
      currentMarkers.filter((marker) => marker.id !== markerId)
    )
  }

  function addDraftMarker() {
    setDraftMarkers((currentMarkers) => [
      ...currentMarkers,
      {
        id: createMarkerId("draft"),
        number: "",
        color: "",
        hex: "#C9A97A",
        confidence: 0,
        rawText: "",
      },
    ])
  }

  async function handleConfirmMarkers() {
    setIsSaving(true)
    setError(null)

    try {
      const savedMarkers = await replaceStoredMarkers(
        draftMarkers.map(({ id, number, color, hex }) => ({ id, number, color, hex }))
      )

      if (savedMarkers.length === 0) {
        setError("Add at least one marker number and color before saving.")
        return
      }

      setMarkers(savedMarkers)
      setScreen("ready")
      setDraftMarkers([])
      setRawText("")
      setProgress(defaultProgress)
      setRegistrationPhoto(null)
    } finally {
      setIsSaving(false)
    }
  }

  function beginRegistration() {
    setError(null)
    setDraftMarkers([])
    setRawText("")
    setProgress(defaultProgress)
    setRegistrationPhoto(null)
    setScreen("register")
  }

  function cancelRegistration() {
    setError(null)
    setDraftMarkers([])
    setRawText("")
    setProgress(defaultProgress)
    setRegistrationPhoto(null)
    setScreen(markers.length > 0 ? "ready" : "register")
  }

  async function handleSaveManagedMarkers(nextMarkers: MarkerRecord[]) {
    const savedMarkers = await replaceStoredMarkers(nextMarkers)
    setMarkers(savedMarkers)
  }

  async function handleClearLibrary() {
    await clearStoredMarkers()
    setMarkers([])
    beginRegistration()
  }

  if (screen === "loading") {
    return (
      <Card className="border-white/70 bg-white/85 shadow-xl shadow-orange-950/5 backdrop-blur-sm">
        <CardContent className="flex min-h-80 flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="size-14 animate-pulse rounded-2xl bg-[#fff1e5]" />
          <div className="space-y-2">
            <p className="font-heading text-2xl text-[#2f1c10]">Loading your marker library</p>
            <p className="text-sm leading-6 text-[#744e39]">
              Checking local storage on this device so the app knows whether to start with setup or matching.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-6 rounded-[36px] border border-white/65 bg-[linear-gradient(135deg,rgba(255,250,244,0.9),rgba(255,239,224,0.72))] p-6 shadow-[0_22px_70px_-35px_rgba(75,33,16,0.45)] backdrop-blur md:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="rounded-full bg-[#f0683a] px-3 py-1 text-[11px] uppercase tracking-[0.24em] text-white hover:bg-[#f0683a]">
            Coloring Book Helper
          </Badge>
          <Badge variant="outline" className="rounded-full border-[#d7c0a0] bg-white/70 text-[#8a5a35]">
            Local-first MVP
          </Badge>
        </div>
        <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div className="space-y-4">
            <h1 className="max-w-3xl font-heading text-4xl leading-tight text-[#2f1c10] sm:text-5xl lg:text-6xl">
              Match a coloring-book zone to the marker numbers you already own.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-[#6e4935] sm:text-lg">
              First, capture your marker box and confirm the extracted numbers and colors. After that, this page lets you manage your saved palette or snap a new color to find the closest marker numbers.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {[
              {
                icon: BookOpenText,
                label: "Marker library",
                value: `${markers.length} saved`,
              },
              {
                icon: Palette,
                label: "Match results",
                value: "Top 5 suggestions",
              },
              {
                icon: PencilRuler,
                label: "Storage",
                value: "This device only",
              },
            ].map((item) => (
              <Card key={item.label} className="border-white/70 bg-white/85 shadow-sm shadow-orange-950/5">
                <CardContent className="flex items-center gap-3 p-4">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-[#fff1e5] text-[#f0683a]">
                    <item.icon className="size-5" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-[#9a7259]">{item.label}</p>
                    <p className="font-heading text-xl text-[#2f1c10]">{item.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {screen === "register" ? (
        <RegisterMarkers
          error={error}
          fileName={registrationPhoto?.fileName ?? null}
          hasStoredMarkers={markers.length > 0}
          isProcessing={isExtracting}
          onCancel={markers.length > 0 ? cancelRegistration : undefined}
          onExtract={handleExtractMarkers}
          onFileSelected={handleRegistrationFileSelected}
          previewUrl={registrationPhoto?.previewUrl ?? null}
          progress={progress.progress}
          progressLabel={progress.status}
        />
      ) : null}

      {screen === "review" ? (
        <ReviewMarkers
          isSaving={isSaving}
          markers={draftMarkers}
          onAddMarker={addDraftMarker}
          onConfirm={handleConfirmMarkers}
          onRemoveMarker={removeDraftMarker}
          onRetakePhoto={beginRegistration}
          onUpdateMarker={updateDraftMarker}
          photoPreviewUrl={registrationPhoto?.previewUrl ?? null}
          rawText={rawText}
          replacingExistingMarkers={markers.length > 0}
        />
      ) : null}

      {screen === "ready" ? (
        <Card className="border-white/70 bg-white/85 shadow-xl shadow-orange-950/5 backdrop-blur-sm">
          <CardHeader className="gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="rounded-full bg-[#2f7f79] px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-white hover:bg-[#2f7f79]">
                Your Palette Is Ready
              </Badge>
              <Badge variant="outline" className="rounded-full border-[#d7c0a0] bg-[#fff7ed] text-[#8a5a35]">
                {markers.length} markers stored locally
              </Badge>
            </div>
            <div className="space-y-1">
              <CardTitle className="text-2xl text-[#2f1c10]">Work with your saved marker colors</CardTitle>
              <CardDescription className="text-sm leading-6 text-[#744e39]">
                Switch between matching a new photo and maintaining the marker data saved on this browser.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs className="gap-5" defaultValue="match">
              <TabsList className="rounded-full bg-[#f6e7d8] p-1">
                <TabsTrigger className="rounded-full px-4" value="match">
                  Find closest marker
                </TabsTrigger>
                <TabsTrigger className="rounded-full px-4" value="manage">
                  Manage saved colors
                </TabsTrigger>
              </TabsList>
              <TabsContent value="match">
                <FindColorMatch markers={markers} />
              </TabsContent>
              <TabsContent value="manage">
                <ManageColors
                  markers={markers}
                  onClearLibrary={handleClearLibrary}
                  onReplaceWithPhoto={beginRegistration}
                  onSave={handleSaveManagedMarkers}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}
