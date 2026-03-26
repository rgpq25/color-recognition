import { ChangeEvent } from "react"
import Image from "next/image"
import { Camera, ImagePlus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"

type PhotoInputProps = {
  title: string
  description: string
  previewUrl?: string | null
  fileName?: string | null
  helperText?: string
  disabled?: boolean
  onFileSelected: (file: File) => void | Promise<void>
}

export function PhotoInput({
  title,
  description,
  previewUrl,
  fileName,
  helperText,
  disabled,
  onFileSelected,
}: PhotoInputProps) {
  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    await onFileSelected(file)
    event.target.value = ""
  }

  return (
    <Card className="border-white/70 bg-white/80 shadow-lg shadow-orange-950/5 backdrop-blur-sm">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="rounded-full bg-[#f0683a] px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-white hover:bg-[#f0683a]">
            Camera Upload
          </Badge>
          <Badge variant="outline" className="rounded-full border-[#d7c0a0] bg-[#fff7ed] text-[#8a5a35]">
            Phone + Desktop
          </Badge>
        </div>
        <div className="space-y-1">
          <CardTitle className="text-xl text-[#402515]">{title}</CardTitle>
          <CardDescription className="max-w-xl text-sm leading-6 text-[#76503b]">
            {description}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <label className="group flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-[28px] border border-dashed border-[#d8b48f] bg-[linear-gradient(145deg,rgba(255,248,240,0.95),rgba(255,239,220,0.8))] p-6 text-center transition hover:border-[#f0683a] hover:bg-[linear-gradient(145deg,rgba(255,247,237,0.98),rgba(255,236,214,0.94))]">
          <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-[#fff1e5] text-[#f0683a] shadow-sm shadow-orange-950/10">
            <Camera className="size-6" />
          </div>
          <p className="font-medium text-[#402515]">Take a photo or choose one from your gallery</p>
          <p className="mt-2 max-w-sm text-sm leading-6 text-[#7a5641]">
            A straight, well-lit photo works best when the marker numbers and names are visible.
          </p>
          <div className="mt-4 flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#a87050]">
            <ImagePlus className="size-3.5" />
            <span>{fileName ?? "Tap to pick an image"}</span>
          </div>
          <Input
            accept="image/*"
            capture="environment"
            className="sr-only"
            disabled={disabled}
            onChange={handleChange}
            type="file"
          />
        </label>

        <div className="flex min-h-64 items-center justify-center overflow-hidden rounded-[28px] border border-[#ead8c5] bg-[#fffaf4] p-2 shadow-inner shadow-orange-950/5">
          {previewUrl ? (
            <div className="relative h-full min-h-64 w-full overflow-hidden rounded-[22px]">
              <Image
                alt={fileName ?? "Selected photo"}
                className="object-cover"
                fill
                sizes="(min-width: 1024px) 32rem, 100vw"
                src={previewUrl}
                unoptimized
              />
            </div>
          ) : (
            <div className="space-y-3 px-6 text-center text-sm text-[#8a6c58]">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#f6e7d8] text-[#bb744d]">
                <ImagePlus className="size-5" />
              </div>
              <p>Your photo preview shows up here.</p>
              <p className="text-xs uppercase tracking-[0.18em] text-[#b18a6c]">
                Nothing is saved until you confirm.
              </p>
            </div>
          )}
        </div>
        {helperText ? (
          <p className="text-sm leading-6 text-[#845742] lg:col-span-2">{helperText}</p>
        ) : null}
      </CardContent>
    </Card>
  )
}
