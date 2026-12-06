import { Input } from "@/src/shared/components/ui/input"
import { Label } from "@/src/shared/components/ui/label"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const labelDemos: readonly GalleryDemoItem[] = [
  {
    label: "Con un campo",
    code: `
<div className="flex w-full max-w-sm flex-col gap-1.5">
  <Label htmlFor="gallery-label-input">Comercio</Label>
  <Input id="gallery-label-input" placeholder="Mercado Central" />
</div>
`,
    node: (
      <div className="flex w-full max-w-sm flex-col gap-1.5">
        <Label htmlFor="gallery-label-input">Comercio</Label>
        <Input id="gallery-label-input" placeholder="Mercado Central" />
      </div>
    ),
  },
]

export const labelVariantDemos: GalleryVariantGroupDemos = {
  states: [
    {
      label: "normal",
      node: (
        <div className="flex w-full max-w-sm flex-col gap-1.5">
          <Label htmlFor="variant-label-normal">Comercio</Label>
          <Input id="variant-label-normal" placeholder="Mercado Central" />
        </div>
      ),
    },
    {
      label: "disabled por el control",
      node: (
        <div className="flex w-full max-w-sm flex-col gap-1.5">
          <Label htmlFor="variant-label-disabled">Comercio</Label>
          <Input
            id="variant-label-disabled"
            defaultValue="Cuenta archivada"
            disabled
          />
        </div>
      ),
    },
  ],
}
