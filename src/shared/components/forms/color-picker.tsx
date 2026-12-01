"use client"

import { CheckIcon, PaletteIcon } from "lucide-react"
import { useCallback, useId, useRef, useState } from "react"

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
]

type ColorPickerSwatchVariant = "circle" | "square" | "input" | "button"

const TRIGGER_SHAPE_CLASS_NAMES: Record<ColorPickerSwatchVariant, string> = {
  circle: "w-9 rounded-full",
  square: "w-9 rounded-sm",
  input: "w-full rounded-lg",
  button: "w-full rounded-lg",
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
              "h-9 cursor-pointer border border-border shadow-sm hover:shadow-md",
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
                  aria-label={presetColor}
                  className="size-7 min-w-7 rounded-md border-transparent p-0 aria-pressed:ring-2 aria-pressed:ring-foreground"
                  style={{ backgroundColor: presetColor }}
                >
                  {color === presetColor ? (
                    <CheckIcon
                      className="size-3.5 text-white drop-shadow"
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
              <InputGroup>
                <InputGroupAddon>
                  <PaletteIcon />
                </InputGroupAddon>
                <InputGroupInput
                  id={customInputId}
                  type="color"
                  value={color}
                  disabled={disabled}
                  onChange={(event) => handleColorChange(event.target.value)}
                  className="h-6 cursor-pointer p-0"
                />
              </InputGroup>
            </Field>
          </PopoverPopup>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  )
}
