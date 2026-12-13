import { needsWhiteTextShadow } from "@/src/shared/appearance"

/**
 * Tono del texto sobre el acento que la persona eligió para una entidad. Un
 * acento claro pide negro: el blanco ahí no llega a 4.5:1.
 */
export type AccentSurface = "dark" | "light"

export function accentSurface(accent: string): AccentSurface {
  return needsWhiteTextShadow(accent) ? "light" : "dark"
}

/** Texto y controles de un hero pintado con el color de la entidad. */
export const ACCENT_SURFACE_CLASS = {
  dark: {
    strong: "text-white",
    muted: "text-white/70",
    faint: "text-white/60",
    help: "text-white/70 hover:text-white",
    divider: "bg-white/40",
    softButton: "bg-white/15 text-white hover:bg-white/25",
    positive: "text-[color-mix(in_srgb,var(--success)_42%,white)]",
    negative: "text-[color-mix(in_srgb,var(--destructive)_55%,white)]",
  },
  light: {
    strong: "text-black",
    muted: "text-black/70",
    faint: "text-black/60",
    help: "text-black/70 hover:text-black",
    divider: "bg-black/30",
    softButton: "bg-black/10 text-black hover:bg-black/20",
    positive: "text-[color-mix(in_srgb,var(--success)_42%,black)]",
    negative: "text-[color-mix(in_srgb,var(--destructive)_55%,black)]",
  },
} as const
