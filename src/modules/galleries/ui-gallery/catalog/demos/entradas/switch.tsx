import { Label } from "@/src/shared/components/ui/label"
import { Switch } from "@/src/shared/components/ui/switch"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const switchDemos: readonly GalleryDemoItem[] = [
  {
    label: "Encendido, apagado y deshabilitado",
    code: `
<div className="flex flex-col gap-3">
  <div className="flex items-center gap-2">
    <Switch id="gallery-switch-1" defaultChecked />
    <Label htmlFor="gallery-switch-1">Avisos</Label>
  </div>
  <div className="flex items-center gap-2">
    <Switch id="gallery-switch-2" />
    <Label htmlFor="gallery-switch-2">Resumen semanal</Label>
  </div>
  <div className="flex items-center gap-2">
    <Switch id="gallery-switch-3" disabled />
    <Label htmlFor="gallery-switch-3">No disponible</Label>
  </div>
</div>
`,
    node: (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Switch id="gallery-switch-1" defaultChecked />
          <Label htmlFor="gallery-switch-1">Avisos</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch id="gallery-switch-2" />
          <Label htmlFor="gallery-switch-2">Resumen semanal</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch id="gallery-switch-3" disabled />
          <Label htmlFor="gallery-switch-3">No disponible</Label>
        </div>
      </div>
    ),
  },
]

export const switchVariantDemos: GalleryVariantGroupDemos = {
  states: [
    {
      label: "on",
      node: (
        <div className="flex items-center gap-2">
          <Switch id="variant-switch-on" defaultChecked />
          <Label htmlFor="variant-switch-on">Avisos</Label>
        </div>
      ),
    },
    {
      label: "off",
      node: (
        <div className="flex items-center gap-2">
          <Switch id="variant-switch-off" />
          <Label htmlFor="variant-switch-off">Resumen semanal</Label>
        </div>
      ),
    },
    {
      label: "disabled",
      node: (
        <div className="flex items-center gap-2">
          <Switch id="variant-switch-disabled" disabled />
          <Label htmlFor="variant-switch-disabled">No disponible</Label>
        </div>
      ),
    },
  ],
}
