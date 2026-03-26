import { useState } from "react"
import { Loader2, ScanEye, Search } from "lucide-react"

import { MatchResults } from "@/components/match-results"
import { PhotoInput } from "@/components/photo-input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { buildMarkerMatches } from "@/lib/color-utils"
import { readFileAsDataUrl, sampleFocusColorFromImage } from "@/lib/image-utils"
import { ColorSample, MarkerMatch, MarkerRecord } from "@/lib/marker-types"

type FindColorMatchProps = {
  markers: MarkerRecord[]
}

export function FindColorMatch({ markers }: FindColorMatchProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sample, setSample] = useState<ColorSample | null>(null)
  const [matches, setMatches] = useState<MarkerMatch[]>([])

  async function handleFileSelected(file: File) {
    setPreviewUrl(await readFileAsDataUrl(file))
    setFileName(file.name)
    setSample(null)
    setMatches([])
    setError(null)
  }

  async function handleAnalyze() {
    if (!previewUrl) {
      return
    }

    setIsAnalyzing(true)
    setError(null)

    try {
      const sampledColor = await sampleFocusColorFromImage(previewUrl)

      setSample(sampledColor)
      setMatches(buildMarkerMatches(sampledColor.hex, markers).slice(0, 5))
    } catch {
      setError("The app could not sample a color from that photo. Try a clearer, closer image.")
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="grid gap-4">
      <Card className="border-[#edd7be] bg-[linear-gradient(135deg,rgba(255,247,237,0.95),rgba(255,241,230,0.85))] shadow-lg shadow-orange-950/5">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="rounded-full bg-[#f0683a] px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-white hover:bg-[#f0683a]">
                Quick Match
              </Badge>
              <Badge variant="outline" className="rounded-full border-[#d7c0a0] bg-white/70 text-[#8a5a35]">
                Not stored
              </Badge>
            </div>
            <p className="text-sm leading-6 text-[#744e39]">
              Center the color you want matched in the photo. The app samples the middle area and compares it against your saved swatches.
            </p>
          </div>
          <Button
            className="h-11 rounded-full bg-[#2f7f79] px-5 text-white hover:bg-[#266964]"
            disabled={!previewUrl || isAnalyzing}
            onClick={handleAnalyze}
            size="lg"
            type="button"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Analyzing color
              </>
            ) : (
              <>
                <Search className="size-4" />
                Find best matches
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <PhotoInput
        description="Take a close-up of the color area from the coloring book or marker test sheet. The photo is only used for this one lookup."
        fileName={fileName}
        helperText="Try to avoid shadows and strong highlights. A tight crop around the color zone improves the result."
        onFileSelected={handleFileSelected}
        previewUrl={previewUrl}
        title="Take a photo of the color you need to match"
      />

      {isAnalyzing ? (
        <Card className="border-[#d7c0a0] bg-white/85">
          <CardContent className="flex items-center gap-3 p-4 text-sm text-[#744e39]">
            <ScanEye className="size-4 animate-pulse text-[#f0683a]" />
            Sampling the center of your photo and comparing it against your saved markers.
          </CardContent>
        </Card>
      ) : null}

      {error ? (
        <Card className="border-[#f0c2b1] bg-[#fff1ec] text-[#8d3921]">
          <CardContent className="p-4 text-sm leading-6">{error}</CardContent>
        </Card>
      ) : null}

      <MatchResults matches={matches} sample={sample} />
    </div>
  )
}
