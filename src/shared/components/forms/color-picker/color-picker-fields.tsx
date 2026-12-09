"use client"

import { useState } from "react"
import { HashIcon, PaletteIcon } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select"
import {
  COLOR_FORMAT,
  COLOR_FORMATS,
  type ColorFormat,
} from "./lib/color-conversions"

const FORMAT_LABELS: Record<ColorFormat, string> = {
  [COLOR_FORMAT.HEX]: "Hex",
  [COLOR_FORMAT.RGB]: "RGB",
  [COLOR_FORMAT.HSL]: "HSL",
}

type ColorPickerFieldsProps = {
  format: ColorFormat
  /** El color en el formato elegido. */
  formatted: string
  disabled: boolean
  onFormatChange: (format: ColorFormat) => void
  /** Devuelve `false` si el texto no es un color: se descarta el borrador. */
  onCommitText: (text: string) => boolean
}

/**
 * Formato y valor. Mientras se escribe manda el borrador; al confirmar, el
 * campo vuelve a mostrar el color real.
 */
export function ColorPickerFields({
  format,
  formatted,
  disabled,
  onFormatChange,
  onCommitText,
}: ColorPickerFieldsProps) {
  const [textDraft, setTextDraft] = useState<string | null>(null)

  function commitText() {
    onCommitText(textDraft ?? formatted)
    setTextDraft(null)
  }

  return (
    <div className="flex items-start gap-2">
      <Select
        value={format}
        onValueChange={(next) => onFormatChange(next as ColorFormat)}
        disabled={disabled}
      >
        <SelectTrigger
          size="sm"
          icon={PaletteIcon}
          aria-label="Formato de color"
          className="w-[104px] shrink-0"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {COLOR_FORMATS.map((option) => (
            <SelectItem key={option} value={option}>
              {FORMAT_LABELS[option]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <InputGroup className="min-w-0 flex-1">
        <InputGroupAddon align="inline-start">
          <HashIcon aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          value={textDraft ?? formatted}
          aria-label="Valor del color"
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          onChange={(event) => setTextDraft(event.target.value)}
          onBlur={commitText}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              commitText()
            }
          }}
          className="text-center font-mono text-sm"
        />
      </InputGroup>
    </div>
  )
}
