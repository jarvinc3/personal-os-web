import { useState } from "react"
import { PaletteIcon } from "lucide-react"

import { GALLERY_ACCENT } from "@/src/modules/galleries/ui-gallery/fixtures/values"
import { ColorPickerSwatch } from "@/src/shared/components/forms/color-picker"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

function ColorPickerDemo() {
  const [color, setColor] = useState("#0f766e")

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ColorPickerSwatch
        id="galeria-color-circulo"
        variant="circle"
        value={color}
        onChange={setColor}
      />
      <ColorPickerSwatch
        id="galeria-color-cuadrado"
        variant="square"
        defaultColor="#9333ea"
      />
      <ColorPickerSwatch
        id="galeria-color-deshabilitado"
        variant="circle"
        defaultColor="#64748b"
        disabled
      />
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <PaletteIcon className="size-3.5" aria-hidden />
        {color}
      </span>
    </div>
  )
}

export const colorPickerSwatchDemos: readonly GalleryDemoItem[] = [
  {
    label: "Círculo, cuadrado y deshabilitado",
    code: `
const [color, setColor] = useState("#0f766e")

<div className="flex flex-wrap items-center gap-3">
  <ColorPickerSwatch
    id="galeria-color-circulo"
    variant="circle"
    value={color}
    onChange={setColor}
  />
  <ColorPickerSwatch
    id="galeria-color-cuadrado"
    variant="square"
    defaultColor="#9333ea"
  />
  <ColorPickerSwatch
    id="galeria-color-deshabilitado"
    variant="circle"
    defaultColor="#64748b"
    disabled
  />
  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
    <PaletteIcon className="size-3.5" aria-hidden />
    {color}
  </span>
</div>
`,
    node: <ColorPickerDemo />,
  },
]

export const colorPickerSwatchVariantDemos: GalleryVariantGroupDemos = {
  variant: [
    {
      label: "circle",
      node: (
        <ColorPickerSwatch
          id="variant-color-circle"
          variant="circle"
          defaultColor={GALLERY_ACCENT}
        />
      ),
    },
    {
      label: "square",
      node: (
        <ColorPickerSwatch
          id="variant-color-square"
          variant="square"
          defaultColor="#9333ea"
        />
      ),
    },
    {
      label: "input",
      node: (
        <ColorPickerSwatch
          id="variant-color-input"
          variant="input"
          defaultColor="#0ea5e9"
        />
      ),
    },
    {
      label: "button",
      node: (
        <ColorPickerSwatch
          id="variant-color-button"
          variant="button"
          defaultColor="#f43f5e"
        />
      ),
    },
  ],
  states: [
    {
      label: "normal",
      node: (
        <ColorPickerSwatch
          id="variant-color-normal"
          variant="circle"
          defaultColor={GALLERY_ACCENT}
        />
      ),
    },
    {
      label: "disabled",
      node: (
        <ColorPickerSwatch
          id="variant-color-disabled"
          variant="circle"
          defaultColor="#64748b"
          disabled
        />
      ),
    },
  ],
}
