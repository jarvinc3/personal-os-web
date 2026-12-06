import { Label } from "@/src/shared/components/ui/label"
import {
  RadioGroup,
  RadioGroupItem,
} from "@/src/shared/components/ui/radio-group"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const radioGroupDemos: readonly GalleryDemoItem[] = [
  {
    label: "Elegido y deshabilitado",
    code: `
<RadioGroup defaultValue="claro" className="gap-2">
  <div className="flex items-center gap-2">
    <RadioGroupItem value="claro" id="gallery-radio-1" />
    <Label htmlFor="gallery-radio-1">Tema claro</Label>
  </div>
  <div className="flex items-center gap-2">
    <RadioGroupItem value="oscuro" id="gallery-radio-2" />
    <Label htmlFor="gallery-radio-2">Tema oscuro</Label>
  </div>
  <div className="flex items-center gap-2">
    <RadioGroupItem value="sistema" id="gallery-radio-3" disabled />
    <Label htmlFor="gallery-radio-3">Sistema</Label>
  </div>
</RadioGroup>
`,
    node: (
      <RadioGroup defaultValue="claro" className="gap-2">
        <div className="flex items-center gap-2">
          <RadioGroupItem value="claro" id="gallery-radio-1" />
          <Label htmlFor="gallery-radio-1">Tema claro</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="oscuro" id="gallery-radio-2" />
          <Label htmlFor="gallery-radio-2">Tema oscuro</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="sistema" id="gallery-radio-3" disabled />
          <Label htmlFor="gallery-radio-3">Sistema</Label>
        </div>
      </RadioGroup>
    ),
  },
]

export const radioGroupVariantDemos: GalleryVariantGroupDemos = {
  value: [
    {
      label: "controlado",
      node: (
        <RadioGroup value="claro" className="gap-2" aria-label="Tema">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="claro" id="variant-radio-controlled-1" />
            <Label htmlFor="variant-radio-controlled-1">Tema claro</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="oscuro" id="variant-radio-controlled-2" />
            <Label htmlFor="variant-radio-controlled-2">Tema oscuro</Label>
          </div>
        </RadioGroup>
      ),
    },
    {
      label: "defaultValue",
      node: (
        <RadioGroup defaultValue="oscuro" className="gap-2" aria-label="Tema">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="claro" id="variant-radio-default-1" />
            <Label htmlFor="variant-radio-default-1">Tema claro</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="oscuro" id="variant-radio-default-2" />
            <Label htmlFor="variant-radio-default-2">Tema oscuro</Label>
          </div>
        </RadioGroup>
      ),
    },
  ],
  states: [
    {
      label: "normal",
      node: (
        <RadioGroup className="gap-2" aria-label="Tema sin elegir">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="claro" id="variant-radio-normal-1" />
            <Label htmlFor="variant-radio-normal-1">Tema claro</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="oscuro" id="variant-radio-normal-2" />
            <Label htmlFor="variant-radio-normal-2">Tema oscuro</Label>
          </div>
        </RadioGroup>
      ),
    },
    {
      label: "selected",
      node: (
        <RadioGroup defaultValue="claro" className="gap-2" aria-label="Tema">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="claro" id="variant-radio-selected-1" />
            <Label htmlFor="variant-radio-selected-1">Tema claro</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="oscuro" id="variant-radio-selected-2" />
            <Label htmlFor="variant-radio-selected-2">Tema oscuro</Label>
          </div>
        </RadioGroup>
      ),
    },
    {
      label: "disabled",
      node: (
        <RadioGroup
          defaultValue="claro"
          disabled
          className="gap-2"
          aria-label="Tema deshabilitado"
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem value="claro" id="variant-radio-disabled-1" />
            <Label htmlFor="variant-radio-disabled-1">Tema claro</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="oscuro" id="variant-radio-disabled-2" />
            <Label htmlFor="variant-radio-disabled-2">Tema oscuro</Label>
          </div>
        </RadioGroup>
      ),
    },
  ],
}
