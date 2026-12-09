import { contrastRatio, readableTextColor } from "@/src/shared/appearance/color"

export type PaletteColor = {
  label: string
  hex: string
}

/** Paleta global de la web: el selector y Apariencia leen esta misma lista. */
export const COLOR_PALETTE_RECENTS = [
  { label: "Cobalto", hex: "#3B82F6" },
  { label: "Mandarina", hex: "#F97316" },
  { label: "Amatista", hex: "#A855F7" },
  { label: "Lavanda", hex: "#A78BFA" },
  { label: "Cereza", hex: "#EF4444" },
  { label: "Hierba", hex: "#22C55E" },
  { label: "Mostaza", hex: "#EAB308" },
  { label: "Fucsia", hex: "#EC4899" },
  { label: "Miel", hex: "#F59E0B" },
  { label: "Cielo", hex: "#0EA5E9" },
  { label: "Turquesa", hex: "#14B8A6" },
  { label: "Lima", hex: "#84CC16" },
  { label: "Aguamarina", hex: "#06B6D4" },
  { label: "Esmeralda", hex: "#10B981" },
  { label: "Coral", hex: "#F43F5E" },
  { label: "Orquídea", hex: "#D946EF" },
] as const satisfies readonly PaletteColor[]

export const COLOR_PALETTE_PRESETS = [
  { label: "Negro", hex: "#000000" },
  { label: "Gris oscuro", hex: "#404040" },
  { label: "Gris", hex: "#737373" },
  { label: "Gris claro", hex: "#A3A3A3" },
  { label: "Gris muy claro", hex: "#D4D4D4" },
  { label: "Blanco", hex: "#FFFFFF" },
  { label: "Rojo oscuro", hex: "#7F1D1D" },
  { label: "Azul marino", hex: "#1E3A8A" },
  { label: "Verde petróleo", hex: "#0F766E" },
  { label: "Verde oscuro", hex: "#166534" },
  { label: "Marrón oscuro", hex: "#713F12" },
  { label: "Morado oscuro", hex: "#581C87" },
  { label: "Burdeos", hex: "#831843" },
  { label: "Azul profundo", hex: "#0C4A6E" },
  { label: "Café oscuro", hex: "#422006" },
  { label: "Índigo oscuro", hex: "#1E1B4B" },
] as const satisfies readonly PaletteColor[]

/** Color primario con el que arranca la app; el mismo de siempre. */
export const DEFAULT_PRIMARY_COLOR = "#D6C5B3"

const MIN_AA_CONTRAST = 4.5

/** Un color aguanta texto encima si el mejor de negro o blanco llega a AA. */
export function paletteColorCarriesText(hex: string): boolean {
  return contrastRatio(hex, readableTextColor(hex)) >= MIN_AA_CONTRAST
}

/** Los colores de la paleta que Apariencia puede ofrecer como color primario. */
export function paletteColorsWithText(
  colors: readonly PaletteColor[]
): readonly PaletteColor[] {
  return colors.filter((color) => paletteColorCarriesText(color.hex))
}

/** Nombre del color si está en la paleta; `null` cuando es uno propio. */
export function paletteColorName(hex: string): string | null {
  const normalized = hex.toUpperCase()
  const found = [...COLOR_PALETTE_RECENTS, ...COLOR_PALETTE_PRESETS].find(
    (color) => color.hex === normalized
  )

  return found?.label ?? null
}

/** El nombre del color o, si no está en la paleta, el propio hex. */
export function colorPaletteLabel(hex: string): string {
  return paletteColorName(hex) ?? hex.toUpperCase()
}
