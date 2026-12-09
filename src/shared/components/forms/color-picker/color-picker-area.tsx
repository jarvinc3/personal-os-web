"use client"

import type { KeyboardEvent } from "react"

import { cn } from "@/src/shared/lib/utils"
import { clamp } from "./lib/color-conversions"
import { useColorDrag } from "./lib/use-color-drag"

const ARROW_STEP = 1
const BIG_STEP = 10

type ColorPickerAreaProps = {
  /** Saturación y brillo, de 0 a 100. */
  saturation: number
  brightness: number
  /** Color del matiz puro: el fondo del área depende de él. */
  hueCss: string
  hex: string
  onPositionChange: (position: { horizontal: number; vertical: number }) => void
  onRelease: () => void
}

/**
 * Área de saturación y brillo. Se arrastra con el puntero y se mueve con las
 * flechas: horizontal la saturación, vertical el brillo.
 */
export function ColorPickerArea({
  saturation,
  brightness,
  hueCss,
  hex,
  onPositionChange,
  onRelease,
}: ColorPickerAreaProps) {
  const drag = useColorDrag({ onDrag: onPositionChange, onRelease })
  const roundedSaturation = Math.round(saturation)
  const roundedBrightness = Math.round(brightness)

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? BIG_STEP : ARROW_STEP
    const position = {
      horizontal: saturation / 100,
      vertical: 1 - brightness / 100,
    }

    if (event.key === "ArrowLeft") {
      position.horizontal = clamp(position.horizontal - step / 100, 0, 1)
    } else if (event.key === "ArrowRight") {
      position.horizontal = clamp(position.horizontal + step / 100, 0, 1)
    } else if (event.key === "ArrowUp") {
      position.vertical = clamp(position.vertical - step / 100, 0, 1)
    } else if (event.key === "ArrowDown") {
      position.vertical = clamp(position.vertical + step / 100, 0, 1)
    } else {
      return
    }

    event.preventDefault()
    onPositionChange(position)
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Saturación y brillo"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={roundedSaturation}
      aria-valuetext={`Saturación ${roundedSaturation} %, brillo ${roundedBrightness} %`}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative h-40 w-full cursor-crosshair touch-none rounded-[14px] outline-none",
        "focus-visible:ring-3 focus-visible:ring-ring/30"
      )}
      style={{
        background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), ${hueCss}`,
      }}
      {...drag}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute size-4.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgba(0,0,0,0.15),0_1px_3px_rgba(0,0,0,0.3)]"
        style={{
          left: `${saturation}%`,
          top: `${100 - brightness}%`,
          backgroundColor: hex,
        }}
      />
    </div>
  )
}
