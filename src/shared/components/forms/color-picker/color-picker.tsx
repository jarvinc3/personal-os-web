"use client"

import { useCallback, useId, useRef, useState } from "react"

import { normalizeHexColor } from "@/src/shared/appearance"
import { Button } from "@/src/shared/components/ui/button"
import {
  Popover,
  PopoverPopup,
  PopoverPortal,
  PopoverPositioner,
  PopoverTrigger,
} from "@/src/shared/components/ui/popover"
import { ColorPickerPanel } from "./color-picker-panel"
import {
  ColorPickerTriggerContent,
  colorPickerTriggerClassName,
  type ColorPickerVariant,
} from "./color-picker-trigger"
import { useColorDraft } from "./lib/use-color-draft"
import { useRecentColors } from "./lib/use-recent-colors"

const FALLBACK_COLOR = "#64748B"

type ColorPickerSwatchProps = {
  id?: string
  variant?: ColorPickerVariant
  /** Controlado: el formulario guarda el color y lo devuelve en hex. */
  value?: string
  defaultColor?: string
  disabled?: boolean
  onChange?: (color: string) => void
}

/**
 * Selector de color de la web. El panel vive en un portal dentro de la hoja
 * cuando el selector se monta dentro de un drawer, y entrega hex sin alfa.
 */
export function ColorPickerSwatch({
  id,
  variant = "circle",
  value,
  defaultColor = FALLBACK_COLOR,
  disabled = false,
  onChange,
}: ColorPickerSwatchProps) {
  const generatedId = useId()
  const [internalColor, setInternalColor] = useState(defaultColor)
  const portalContainerRef = useRef<HTMLElement | null>(null)
  const recents = useRecentColors()
  const color = normalizeHexColor(value ?? internalColor) ?? FALLBACK_COLOR

  function handleChange(next: string) {
    if (value === undefined) {
      setInternalColor(next)
    }
    onChange?.(next)
  }

  const draft = useColorDraft({ value: color, onChange: handleChange })

  const setTriggerRef = useCallback((node: HTMLButtonElement | null) => {
    portalContainerRef.current =
      node?.closest<HTMLElement>('[data-slot="drawer-content"]') ?? null
  }, [])

  const compact = variant === "circle" || variant === "square"

  return (
    <Popover>
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            ref={setTriggerRef}
            type="button"
            id={id ?? generatedId}
            variant="outline"
            disabled={disabled}
            aria-label={compact ? `Color ${draft.hex}` : "Elegir color"}
            className={colorPickerTriggerClassName(variant)}
          />
        }
      >
        <ColorPickerTriggerContent variant={variant} hex={draft.hex} />
      </PopoverTrigger>
      <PopoverPortal container={portalContainerRef}>
        <PopoverPositioner side="bottom" align="start" sideOffset={8}>
          <PopoverPopup className="w-[340px] max-w-[calc(100vw-2rem)]">
            <ColorPickerPanel
              draft={draft}
              recents={recents}
              disabled={disabled}
            />
          </PopoverPopup>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  )
}
