import { Separator } from "@/src/shared/components/ui/separator"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const separatorDemos: readonly GalleryDemoItem[] = [
  {
    label: "Horizontal y vertical",
    code: `
<div className="flex w-full flex-col gap-3">
  <span className="text-sm">Movimientos</span>
  <Separator />
  <span className="text-sm">Presupuestos</span>
  <div className="flex h-10 items-center gap-3 text-sm">
    <span>Gastos</span>
    <Separator orientation="vertical" />
    <span>Ingresos</span>
  </div>
</div>
`,
    node: (
      <div className="flex w-full flex-col gap-3">
        <span className="text-sm">Movimientos</span>
        <Separator />
        <span className="text-sm">Presupuestos</span>
        <div className="flex h-10 items-center gap-3 text-sm">
          <span>Gastos</span>
          <Separator orientation="vertical" />
          <span>Ingresos</span>
        </div>
      </div>
    ),
  },
]

export const separatorVariantDemos: GalleryVariantGroupDemos = {
  orientation: [
    {
      label: "horizontal",
      node: (
        <div className="flex w-full max-w-xs flex-col gap-2">
          <span className="text-sm">Gastos</span>
          <Separator />
          <span className="text-sm">Ingresos</span>
        </div>
      ),
    },
    {
      label: "vertical",
      node: (
        <div className="flex h-10 items-center gap-3 text-sm">
          <span>Gastos</span>
          <Separator orientation="vertical" />
          <span>Ingresos</span>
        </div>
      ),
    },
  ],
}
