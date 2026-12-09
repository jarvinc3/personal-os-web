import { Shimmer } from "@/src/shared/components/ai-elements/shimmer"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const shimmerDemos: readonly GalleryDemoItem[] = [
  {
    label: "Una línea en curso",
    code: `
<Shimmer>Consultando presupuestos de diciembre…</Shimmer>
`,
    node: (
      <Shimmer className="text-sm">
        Consultando presupuestos de diciembre…
      </Shimmer>
    ),
  },
  {
    label: "Dos líneas que no cambian de tamaño",
    code: `
<div className="flex flex-col gap-1 text-sm">
  <Shimmer>Leyendo tus cuentas…</Shimmer>
  <Shimmer>Revisando el presupuesto de Comida…</Shimmer>
</div>
`,
    node: (
      <div className="flex flex-col gap-1 text-sm">
        <Shimmer>Leyendo tus cuentas…</Shimmer>
        <Shimmer>Revisando el presupuesto de Comida…</Shimmer>
      </div>
    ),
  },
]

export const shimmerVariantDemos: GalleryVariantGroupDemos = {
  as: [
    {
      label: "span",
      node: <Shimmer className="text-sm">Consultando noviembre…</Shimmer>,
    },
    {
      label: "p",
      node: (
        <Shimmer as="p" className="text-sm">
          Consultando noviembre…
        </Shimmer>
      ),
    },
  ],
  spread: [
    {
      label: "2 px por carácter",
      node: <Shimmer className="text-sm">Consultando categorías…</Shimmer>,
    },
    {
      label: "8 px por carácter",
      node: (
        <Shimmer className="text-sm" spread={8}>
          Consultando categorías…
        </Shimmer>
      ),
    },
  ],
}
