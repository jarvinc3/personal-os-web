"use client"

import { COLOR_PALETTE_PRESETS } from "@/src/shared/appearance"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs"
import { ColorPickerSwatchGrid } from "./color-picker-swatch-grid"

const PRESET_HEXES: readonly string[] = COLOR_PALETTE_PRESETS.map(
  (color) => color.hex
)

const COLOR_ORIGIN = {
  RECENTS: "recents",
  PRESETS: "presets",
} as const

type ColorPickerSwatchesProps = {
  recents: readonly string[]
  selectedHex: string
  disabled: boolean
  onSelect: (hex: string) => void
}

/** Las dos listas de la paleta global: recientes y predefinidos. */
export function ColorPickerSwatches({
  recents,
  selectedHex,
  disabled,
  onSelect,
}: ColorPickerSwatchesProps) {
  return (
    <Tabs defaultValue={COLOR_ORIGIN.RECENTS} className="gap-3">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value={COLOR_ORIGIN.RECENTS}>Recientes</TabsTrigger>
        <TabsTrigger value={COLOR_ORIGIN.PRESETS}>Predefinidos</TabsTrigger>
      </TabsList>
      <TabsContent value={COLOR_ORIGIN.RECENTS}>
        <ColorPickerSwatchGrid
          colors={recents}
          selectedHex={selectedHex}
          disabled={disabled}
          onSelect={onSelect}
        />
      </TabsContent>
      <TabsContent value={COLOR_ORIGIN.PRESETS}>
        <ColorPickerSwatchGrid
          colors={PRESET_HEXES}
          selectedHex={selectedHex}
          disabled={disabled}
          onSelect={onSelect}
        />
      </TabsContent>
    </Tabs>
  )
}
