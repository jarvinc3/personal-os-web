import { ChevronRightIcon } from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import { PendingSurface } from "@/src/shared/components/shell/navigation-pending"
import { Button } from "@/src/shared/components/ui/button"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const pendingSurfaceDemos: readonly GalleryDemoItem[] = [
  {
    label: "En reposo y con la navegación pendiente",
    code: `
<div className="flex flex-wrap items-center gap-3">
  <Button
    variant="outline"
    onClick={() => simulatedTap("Abrir detalle")}
  >
    <ChevronRightIcon />
    Abrir detalle
  </Button>
  <div className="relative overflow-hidden rounded-lg">
    <Button
      variant="outline"
      onClick={() => simulatedTap("Abrir detalle")}
    >
      <ChevronRightIcon />
      Abrir detalle
    </Button>
    <PendingSurface />
  </div>
</div>
`,
    node: (
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={() => simulatedTap("Abrir detalle")}>
          <ChevronRightIcon />
          Abrir detalle
        </Button>
        <div className="relative overflow-hidden rounded-lg">
          <Button
            variant="outline"
            onClick={() => simulatedTap("Abrir detalle")}
          >
            <ChevronRightIcon />
            Abrir detalle
          </Button>
          <PendingSurface />
        </div>
      </div>
    ),
  },
]

export const pendingSurfaceVariantDemos: GalleryVariantGroupDemos = {
  states: [
    {
      label: "idle",
      node: (
        <div className="relative overflow-hidden rounded-lg">
          <Button variant="outline">
            <ChevronRightIcon />
            Abrir detalle
          </Button>
        </div>
      ),
    },
    {
      label: "pending",
      node: (
        <div className="relative overflow-hidden rounded-lg">
          <Button variant="outline">
            <ChevronRightIcon />
            Abrir detalle
          </Button>
          <PendingSurface />
        </div>
      ),
    },
  ],
}
