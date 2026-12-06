import { Checkbox } from "@/src/shared/components/ui/checkbox"
import { Label } from "@/src/shared/components/ui/label"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const checkboxDemos: readonly GalleryDemoItem[] = [
  {
    label: "Marcada, sin marcar y deshabilitada",
    code: `
<div className="flex flex-col gap-2">
  <div className="flex items-center gap-2">
    <Checkbox id="gallery-check-1" defaultChecked />
    <Label htmlFor="gallery-check-1">Recordar destino</Label>
  </div>
  <div className="flex items-center gap-2">
    <Checkbox id="gallery-check-2" />
    <Label htmlFor="gallery-check-2">Enviar copia</Label>
  </div>
  <div className="flex items-center gap-2">
    <Checkbox id="gallery-check-3" disabled />
    <Label htmlFor="gallery-check-3">No disponible</Label>
  </div>
</div>
`,
    node: (
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Checkbox id="gallery-check-1" defaultChecked />
          <Label htmlFor="gallery-check-1">Recordar destino</Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="gallery-check-2" />
          <Label htmlFor="gallery-check-2">Enviar copia</Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="gallery-check-3" disabled />
          <Label htmlFor="gallery-check-3">No disponible</Label>
        </div>
      </div>
    ),
  },
]

export const checkboxVariantDemos: GalleryVariantGroupDemos = {
  states: [
    {
      label: "checked",
      node: (
        <div className="flex items-center gap-2">
          <Checkbox id="variant-check-checked" defaultChecked />
          <Label htmlFor="variant-check-checked">Recordar destino</Label>
        </div>
      ),
    },
    {
      label: "unchecked",
      node: (
        <div className="flex items-center gap-2">
          <Checkbox id="variant-check-unchecked" />
          <Label htmlFor="variant-check-unchecked">Enviar copia</Label>
        </div>
      ),
    },
    {
      label: "indeterminate",
      node: (
        <div className="flex items-center gap-2">
          <Checkbox id="variant-check-mixed" indeterminate />
          <Label htmlFor="variant-check-mixed">Algunas categorías</Label>
        </div>
      ),
    },
    {
      label: "disabled",
      node: (
        <div className="flex items-center gap-2">
          <Checkbox id="variant-check-disabled" disabled />
          <Label htmlFor="variant-check-disabled">No disponible</Label>
        </div>
      ),
    },
  ],
}
