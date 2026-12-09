"use client"

import { useState } from "react"
import { PaletteIcon } from "lucide-react"

import { normalizeHexColor } from "@/src/shared/appearance"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { cn } from "@/src/shared/lib/utils"

type ColorHexFieldProps = {
  id: string
  value: string
  disabled?: boolean
  className?: string
  onChange: (color: string) => void
}

/**
 * Campo de color propio: muestra el hex y deja el selector del sistema en el
 * indicador. Lo usa el color primario de Ajustes.
 */
export function ColorHexField({
  id,
  value,
  disabled = false,
  className,
  onChange,
}: ColorHexFieldProps) {
  const [hexDraft, setHexDraft] = useState<string | null>(null)
  const displayedHex = hexDraft ?? value.toUpperCase()

  function changeHex(next: string) {
    setHexDraft(next.toUpperCase())
    const normalized = normalizeHexColor(next)
    if (normalized !== null) {
      onChange(normalized)
    }
  }

  return (
    <InputGroup className={className}>
      <InputGroupAddon align="inline-start">
        <PaletteIcon aria-hidden />
      </InputGroupAddon>
      <InputGroupInput
        id={id}
        value={displayedHex}
        onChange={(event) => changeHex(event.target.value)}
        onFocus={() => setHexDraft(value.toUpperCase())}
        onBlur={() => setHexDraft(null)}
        disabled={disabled}
        autoComplete="off"
        spellCheck={false}
        className="px-2 font-mono text-sm uppercase"
      />
      <InputGroupAddon align="inline-end" className="py-0">
        <input
          type="color"
          aria-label="Elegir un color"
          value={value}
          disabled={disabled}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => {
            setHexDraft(null)
            onChange(event.target.value.toUpperCase())
          }}
          className={cn(
            // El control nativo pinta un cuadro interno con su padding; se quita para llenar el círculo.
            "size-6 shrink-0 cursor-pointer appearance-none rounded-full border border-border bg-transparent p-0",
            "[&::-webkit-color-swatch-wrapper]:p-0",
            "[&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0",
            "[&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0",
            "disabled:cursor-not-allowed"
          )}
        />
      </InputGroupAddon>
    </InputGroup>
  )
}
