"use client"

import { CheckIcon } from "lucide-react"

import { colorPaletteLabel, readableTextColor } from "@/src/shared/appearance"
import { cn } from "@/src/shared/lib/utils"

type ColorPickerSwatchGridProps = {
  colors: readonly string[]
  /** Color que el selector está mostrando; la muestra coincide por hex. */
  selectedHex: string
  disabled: boolean
  onSelect: (hex: string) => void
}

/** Cuadrícula de muestras; cada una se anuncia con su nombre. */
export function ColorPickerSwatchGrid({
  colors,
  selectedHex,
  disabled,
  onSelect,
}: ColorPickerSwatchGridProps) {
  return (
    <div className="grid grid-cols-8 gap-2">
      {colors.map((color) => {
        const selected = color === selectedHex

        return (
          <button
            key={color}
            type="button"
            aria-label={colorPaletteLabel(color)}
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => onSelect(color)}
            className={cn(
              "flex h-6.5 w-full max-w-7 items-center justify-center rounded-[7px] border border-border outline-none",
              "focus-visible:ring-2 focus-visible:ring-ring",
              "aria-pressed:ring-2 aria-pressed:ring-foreground",
              disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
            )}
            style={{ backgroundColor: color }}
          >
            {selected ? (
              <CheckIcon
                aria-hidden
                className="size-3.5"
                style={{ color: readableTextColor(color) }}
              />
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
