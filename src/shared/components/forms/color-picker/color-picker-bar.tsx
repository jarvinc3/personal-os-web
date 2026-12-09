"use client"

import type { KeyboardEvent } from "react"

import { cn } from "@/src/shared/lib/utils"
import { clamp } from "./lib/color-conversions"
import { useColorDrag } from "./lib/use-color-drag"

const ARROW_STEP = 1
const BIG_STEP = 10

type ColorPickerBarProps = {
  label: string
  /** Posición del indicador, de 0 a 1. */
  value: number
  /** Degradado que pinta la barra; depende del color elegido. */
  backgroundImage: string
  /** Tamaño de cada capa, para el tablero de la opacidad. */
  backgroundSize?: string
  indicatorColor: string
  onPositionChange: (position: { horizontal: number }) => void
  onRelease?: () => void
}

/** Barra arrastrable del selector: el matiz y la opacidad son la misma pieza. */
export function ColorPickerBar({
  label,
  value,
  backgroundImage,
  backgroundSize,
  indicatorColor,
  onPositionChange,
  onRelease,
}: ColorPickerBarProps) {
  const drag = useColorDrag({ onDrag: onPositionChange, onRelease })
  const percent = Math.round(value * 100)

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = (event.shiftKey ? BIG_STEP : ARROW_STEP) / 100

    if (event.key === "ArrowLeft") {
      onPositionChange({ horizontal: clamp(value - step, 0, 1) })
    } else if (event.key === "ArrowRight") {
      onPositionChange({ horizontal: clamp(value + step, 0, 1) })
    } else if (event.key === "Home") {
      onPositionChange({ horizontal: 0 })
    } else if (event.key === "End") {
      onPositionChange({ horizontal: 1 })
    } else {
      return
    }

    event.preventDefault()
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${percent} %`}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative h-3 w-full cursor-pointer touch-none rounded-full outline-none",
        "focus-visible:ring-3 focus-visible:ring-ring/30"
      )}
      style={{ backgroundImage, backgroundSize }}
      {...drag}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 size-4.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgba(0,0,0,0.15),0_1px_3px_rgba(0,0,0,0.3)]"
        style={{ left: `${percent}%`, backgroundColor: indicatorColor }}
      />
    </div>
  )
}
