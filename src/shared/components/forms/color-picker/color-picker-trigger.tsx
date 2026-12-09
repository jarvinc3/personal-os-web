"use client"

import { ChevronsUpDownIcon } from "lucide-react"

import { cn } from "@/src/shared/lib/utils"

export type ColorPickerVariant = "circle" | "square" | "input" | "button"

/** Tablero que se ve bajo el color, igual que en el diseño. */
export const TRANSPARENCY_CHECKER_CLASS_NAME =
  "bg-[conic-gradient(var(--border)_25%,transparent_0_50%,var(--border)_0_75%,transparent_0)] bg-[length:8px_8px]"

const COMPACT_CLASS_NAMES: Record<"circle" | "square", string> = {
  circle: "size-9 rounded-full",
  square: "size-9 rounded-[10px]",
}

const FIELD_CLASS_NAMES: Record<"input" | "button", string> = {
  input: "h-9 w-full gap-2.5 rounded-lg px-3",
  button: "h-10 w-full gap-2.5 rounded-xl pl-2 pr-3",
}

/** Clases del disparador: la forma la decide la variante, no el color. */
export function colorPickerTriggerClassName(variant: ColorPickerVariant) {
  if (variant === "circle" || variant === "square") {
    return cn("relative overflow-hidden p-0", COMPACT_CLASS_NAMES[variant])
  }

  return FIELD_CLASS_NAMES[variant]
}

type ColorPickerTriggerContentProps = {
  variant: ColorPickerVariant
  /** Color elegido, para pintar el disparador. */
  hex: string
}

/** Lo que va dentro del disparador en cada variante. */
export function ColorPickerTriggerContent({
  variant,
  hex,
}: ColorPickerTriggerContentProps) {
  if (variant === "circle" || variant === "square") {
    return (
      <span
        aria-hidden
        className={cn("absolute inset-0", TRANSPARENCY_CHECKER_CLASS_NAME)}
      >
        <span className="absolute inset-0" style={{ backgroundColor: hex }} />
      </span>
    )
  }

  return (
    <>
      <span
        aria-hidden
        className={cn(
          "relative size-5 shrink-0 overflow-hidden rounded-md border border-border",
          TRANSPARENCY_CHECKER_CLASS_NAME
        )}
      >
        <span className="absolute inset-0" style={{ backgroundColor: hex }} />
      </span>
      <span className="flex-1 text-left font-mono text-sm">{hex}</span>
      <ChevronsUpDownIcon
        aria-hidden
        className="size-3.5 text-muted-foreground"
      />
    </>
  )
}
