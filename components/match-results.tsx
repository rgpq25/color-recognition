import { Medal, Percent, SwatchBook } from "lucide-react"

import { ColorSwatch } from "@/components/color-swatch"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ColorSample, MarkerMatch } from "@/lib/marker-types"

type MatchResultsProps = {
  sample: ColorSample | null
  matches: MarkerMatch[]
}

export function MatchResults({ sample, matches }: MatchResultsProps) {
  return (
    <Card className="border-white/70 bg-white/85 shadow-lg shadow-orange-950/5">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="rounded-full bg-[#f0683a] px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-white hover:bg-[#f0683a]">
            Match Results
          </Badge>
          <Badge variant="outline" className="rounded-full border-[#d7c0a0] bg-[#fff7ed] text-[#8a5a35]">
            Top 5 matches
          </Badge>
        </div>
        <div className="space-y-1">
          <CardTitle className="text-2xl text-[#2f1c10]">Closest colors from your saved marker set</CardTitle>
          <CardDescription className="text-sm leading-6 text-[#744e39]">
            These percentages are similarity scores based on the sampled photo color against your saved swatches.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {sample ? (
          <div className="flex flex-wrap items-center gap-4 rounded-[24px] border border-[#ecdccf] bg-[#fffaf6] p-4">
            <ColorSwatch className="size-[4.5rem] rounded-[22px]" hex={sample.hex} label={sample.label} />
            <div className="space-y-1.5">
              <p className="flex items-center gap-2 text-sm font-medium text-[#5d3824]">
                <SwatchBook className="size-4" />
                Sampled photo color
              </p>
              <p className="font-heading text-2xl text-[#2f1c10]">{sample.label}</p>
              <p className="font-mono text-sm uppercase tracking-[0.2em] text-[#8a5a35]">{sample.hex}</p>
            </div>
          </div>
        ) : null}

        {matches.length > 0 ? (
          <div className="grid gap-3">
            {matches.map((match, index) => (
              <div
                key={match.marker.id}
                className="flex flex-wrap items-center gap-4 rounded-[24px] border border-[#ecdccf] bg-[#fffdf9] p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-[#fff1e5] text-[#f0683a]">
                    <Medal className="size-4" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#9a7259]">Rank {index + 1}</p>
                    <p className="font-heading text-xl text-[#2f1c10]">{match.marker.number}</p>
                  </div>
                </div>

                <ColorSwatch className="size-14 rounded-2xl" hex={match.marker.hex} label={match.marker.color} />

                <div className="min-w-[10rem] flex-1">
                  <p className="font-medium text-[#5d3824]">{match.marker.color}</p>
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#8a5a35]">
                    {match.marker.hex}
                  </p>
                </div>

                <Badge className="rounded-full bg-[#2f7f79] px-3 py-1 text-white hover:bg-[#2f7f79]">
                  <Percent className="mr-1 size-3.5" />
                  {match.similarity}% match
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-[24px] border border-dashed border-[#d7c0a0] bg-[#fffaf6] p-6 text-center text-sm leading-6 text-[#815a45]">
            Take a photo of a color zone and the app will show the closest saved marker numbers here.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
