"use client"

import {
  COLOR_PALETTE_RECENTS,
  paletteColorName,
  paletteColorsWithText,
  readableTextColor,
} from "@/src/shared/appearance"
import { ColorHexField } from "@/src/shared/components/forms/color-picker"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { FieldLabel } from "@/src/shared/components/ui/field"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"
import { CheckIcon, EyeIcon, PaletteIcon, PipetteIcon } from "lucide-react"

const CUSTOM_COLOR_INPUT_ID = "primary-color-custom"

type EditPrimaryColorEditorProps = {
  value: string
  onSelect: (value: string) => void
}

export function EditPrimaryColorEditor({
  value,
  onSelect,
}: EditPrimaryColorEditorProps) {
  const currentName = paletteColorName(value) ?? "Personalizado"

  return (
    <>
      <SummarySection title="Paleta" icon={PaletteIcon}>
        <ToggleGroup
          value={[value]}
          onValueChange={(next) => {
            if (next.length > 0) {
              onSelect(next[0])
            }
          }}
          variant="outline"
          size="sm"
          aria-label="Paleta de colores primarios"
          className="grid w-full grid-cols-4 gap-3"
        >
          {paletteColorsWithText(COLOR_PALETTE_RECENTS).map((option) => {
            const selected = option.hex === value.toUpperCase()

            return (
              <div
                key={option.hex}
                className="flex flex-col items-center gap-1.5"
              >
                <ToggleGroupItem
                  value={option.hex}
                  aria-label={option.label}
                  className="flex size-12 items-center justify-center rounded-full border-2 border-transparent p-0 transition-transform hover:scale-105 focus-visible:ring-ring/50 aria-pressed:border-foreground"
                  style={{ backgroundColor: option.hex }}
                >
                  {selected ? (
                    <CheckIcon
                      aria-hidden
                      className="size-5"
                      style={{ color: readableTextColor(option.hex) }}
                    />
                  ) : null}
                </ToggleGroupItem>
                <span className="text-[11px] text-muted-foreground">
                  {option.label}
                </span>
              </div>
            )
          })}
        </ToggleGroup>
      </SummarySection>

      <SummarySection title="Personalizado" icon={PipetteIcon}>
        <div className="flex w-full items-center gap-3 rounded-xl border border-border bg-card p-3">
          <PipetteIcon
            aria-hidden
            className="size-4.5 shrink-0 text-muted-foreground"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <FieldLabel htmlFor={CUSTOM_COLOR_INPUT_ID} className="text-sm">
              Elige cualquier color
            </FieldLabel>
            <p className="text-xs text-muted-foreground">
              El texto encima se ajusta solo.
            </p>
          </div>
          <ColorHexField
            id={CUSTOM_COLOR_INPUT_ID}
            value={value}
            className="w-32 shrink-0"
            onChange={onSelect}
          />
        </div>
      </SummarySection>

      <SummarySection title="Vista previa" icon={EyeIcon}>
        <div className="flex flex-col gap-2">
          <div className="rounded-lg bg-primary px-3 py-2.5 text-sm font-medium text-primary-foreground">
            Texto sobre el color primario
          </div>
          <span className="text-xs text-muted-foreground">
            {currentName} · {value}
          </span>
        </div>
      </SummarySection>
    </>
  )
}
