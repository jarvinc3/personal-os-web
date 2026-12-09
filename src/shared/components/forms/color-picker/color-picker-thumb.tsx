"use client"

type ColorPickerThumbProps = {
  /** Posición del centro del indicador dentro de su control. */
  left: string
  top: string
  color: string
}

/** Indicador del color elegido sobre el área y sobre la barra de matiz. */
export function ColorPickerThumb({ left, top, color }: ColorPickerThumbProps) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute size-4.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgba(0,0,0,0.15),0_1px_3px_rgba(0,0,0,0.3)]"
      style={{ left, top, backgroundColor: color }}
    />
  )
}
