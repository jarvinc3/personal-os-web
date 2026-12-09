"use client"

import { CheckIcon, PaletteIcon } from "lucide-react"
import { useCallback, useId, useRef, useState } from "react"

import { BLACK_TEXT, readableTextColor } from "@/src/shared/appearance"
import { Button } from "@/src/shared/components/ui/button"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import {
  Popover,
  PopoverPopup,
  PopoverPortal,
  PopoverPositioner,
  PopoverTrigger,
} from "@/src/shared/components/ui/popover"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"
import { cn } from "@/src/shared/lib/utils"

const PRESET_COLORS = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#eab308",
  "#84cc16",
  "#22c55e",
  "#10b981",
  "#14b8a6",
  "#06b6d4",
  "#0ea5e9",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#d946ef",
  "#ec4899",
  "#f43f5e",
  "#64748b",
] as const

type PresetColor = (typeof PRESET_COLORS)[number]

/** Nombre que anuncia el lector de pantalla, no el hex. */
const PRESET_COLOR_LABEL = {
  "#ef4444": "Rojo",
  "#f97316": "Naranja",
  "#f59e0b": "Ámbar",
  "#eab308": "Amarillo",
  "#84cc16": "Lima",
  "#22c55e": "Verde",
  "#10b981": "Esmeralda",
  "#14b8a6": "Verde azulado",
  "#06b6d4": "Cian",
  "#0ea5e9": "Celeste",
  "#3b82f6": "Azul",
  "#6366f1": "Índigo",
  "#8b5cf6": "Violeta",
  "#a855f7": "Púrpura",
  "#d946ef": "Fucsia",
  "#ec4899": "Rosa",
  "#f43f5e": "Frambuesa",
  "#64748b": "Pizarra",
} satisfies Record<PresetColor, string>

/** El check toma el extremo que contrasta con el preset, claro u oscuro. */
function presetCheckClassName(color: PresetColor): string {
  return readableTextColor(color) === BLACK_TEXT ? "text-black" : "text-white"
}

const HEX_COLOR_INPUT_PATTERN = /^#?([0-9a-f]{6})$/i

type ColorPickerSwatchVariant = "circle" | "square" | "input" | "button"

const TRIGGER_SHAPE_CLASS_NAMES: Record<ColorPickerSwatchVariant, string> = {
  circle: "w-9 rounded-full",
  square: "w-9 rounded-sm",
  input: "w-full rounded-lg",
  button: "w-full rounded-lg",
}

function normalizeHexInput(value: string): string | null {
  const match = HEX_COLOR_INPUT_PATTERN.exec(value.trim())
  const hex = match?.[1]
  if (!hex) {
    return null
  }
  return `#${hex.toLowerCase()}`
}

type ColorHexFieldProps = {
  id: string
  value: string
  disabled?: boolean
  className?: string
  onChange: (color: string) => void
}

/** Campo de color propio: muestra el hex y deja el selector del sistema en el indicador. */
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
    const normalized = normalizeHexInput(next)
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
            onChange(event.target.value)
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

interface ColorPickerSwatchProps {
  id?: string
  variant?: ColorPickerSwatchVariant
  value?: string
  defaultColor?: string
  disabled?: boolean
  onChange?: (color: string) => void
}

export function ColorPickerSwatch({
  id,
  variant = "circle",
  value,
  defaultColor = "#64748b",
  disabled = false,
  onChange,
}: ColorPickerSwatchProps) {
  const generatedId = useId()
  const [internalColor, setInternalColor] = useState(defaultColor)
  const portalContainerRef = useRef<HTMLElement | null>(null)
  const color = value || internalColor
  const triggerId = id ?? generatedId
  const customInputId = `${triggerId}-custom`

  const setTriggerRef = useCallback((node: HTMLButtonElement | null) => {
    portalContainerRef.current =
      node?.closest<HTMLElement>('[data-slot="drawer-content"]') ?? null
  }, [])

  const handleColorChange = (newColor: string) => {
    if (value === undefined) {
      setInternalColor(newColor)
    }
    onChange?.(newColor)
  }

  return (
    <Popover>
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            ref={setTriggerRef}
            type="button"
            id={triggerId}
            aria-label="Elegir color"
            disabled={disabled}
            className={cn(
              "h-9 cursor-pointer border border-border",
              TRIGGER_SHAPE_CLASS_NAMES[variant]
            )}
            style={{ backgroundColor: color }}
          />
        }
      />
      <PopoverPortal container={portalContainerRef}>
        <PopoverPositioner side="bottom" align="start">
          <PopoverPopup className="w-60">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Selecciona un color</span>
              <span
                aria-hidden
                className="size-6 rounded-md border"
                style={{ backgroundColor: color }}
              />
            </div>

            <ToggleGroup
              value={[color]}
              onValueChange={(next) => {
                if (next.length > 0) {
                  handleColorChange(next[0])
                }
              }}
              disabled={disabled}
              variant="outline"
              size="sm"
              aria-label="Colores predefinidos"
              className="grid w-full grid-cols-6 gap-2"
            >
              {PRESET_COLORS.map((presetColor) => (
                <ToggleGroupItem
                  key={presetColor}
                  value={presetColor}
                  aria-label={PRESET_COLOR_LABEL[presetColor]}
                  className="size-7 min-w-7 rounded-md border-transparent p-0 aria-pressed:ring-2 aria-pressed:ring-foreground"
                  style={{ backgroundColor: presetColor }}
                >
                  {color === presetColor ? (
                    <CheckIcon
                      className={cn(
                        "size-3.5",
                        presetCheckClassName(presetColor)
                      )}
                      aria-hidden
                    />
                  ) : null}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>

            <Field>
              <FieldLabel htmlFor={customInputId}>
                Color personalizado
              </FieldLabel>
              <ColorHexField
                id={customInputId}
                value={color}
                disabled={disabled}
                onChange={handleColorChange}
              />
            </Field>
          </PopoverPopup>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  )
}
