import { cn } from "@/lib/utils"

type ColorSwatchProps = {
  hex: string
  label?: string
  className?: string
}

export function ColorSwatch({ hex, label, className }: ColorSwatchProps) {
  return (
    <div
      aria-label={label ?? hex}
      className={cn(
        "rounded-2xl border border-foreground/10 shadow-sm shadow-black/5",
        className
      )}
      style={{ backgroundColor: hex }}
    />
  )
}
