import { ProgressRing } from "@/src/shared/components/data-display/progress-ring"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const progressRingDemos: readonly GalleryDemoItem[] = [
  {
    label: "Avance bajo, medio, completo y con color de entidad",
    code: `
<div className="flex flex-wrap items-center gap-4">
  <ProgressRing
    value={25}
    size={56}
    thickness={4}
    arcClassName="stroke-primary"
  >
    <span className="text-[11px] font-semibold tabular-nums">25%</span>
  </ProgressRing>
  <ProgressRing
    value={70}
    size={56}
    thickness={4}
    arcClassName="stroke-success"
  >
    <span className="text-[11px] font-semibold tabular-nums">70%</span>
  </ProgressRing>
  <ProgressRing value={100} size={56} thickness={4} color="#0f766e">
    <span className="text-[11px] font-semibold tabular-nums">100%</span>
  </ProgressRing>
</div>
`,
    node: (
      <div className="flex flex-wrap items-center gap-4">
        <ProgressRing
          value={25}
          size={56}
          thickness={4}
          arcClassName="stroke-primary"
        >
          <span className="text-[11px] font-semibold tabular-nums">25%</span>
        </ProgressRing>
        <ProgressRing
          value={70}
          size={56}
          thickness={4}
          arcClassName="stroke-success"
        >
          <span className="text-[11px] font-semibold tabular-nums">70%</span>
        </ProgressRing>
        <ProgressRing value={100} size={56} thickness={4} color="#0f766e">
          <span className="text-[11px] font-semibold tabular-nums">100%</span>
        </ProgressRing>
      </div>
    ),
  },
]

export const progressRingVariantDemos: GalleryVariantGroupDemos = {
  value: [
    {
      label: "0",
      node: (
        <ProgressRing value={0} size={56} thickness={4}>
          <span className="text-[11px] font-semibold tabular-nums">0%</span>
        </ProgressRing>
      ),
    },
    {
      label: "50",
      node: (
        <ProgressRing value={50} size={56} thickness={4}>
          <span className="text-[11px] font-semibold tabular-nums">50%</span>
        </ProgressRing>
      ),
    },
    {
      label: "100",
      node: (
        <ProgressRing value={100} size={56} thickness={4}>
          <span className="text-[11px] font-semibold tabular-nums">100%</span>
        </ProgressRing>
      ),
    },
    {
      label: "140 (se recorta a 100)",
      node: (
        <ProgressRing value={140} size={56} thickness={4}>
          <span className="text-[11px] font-semibold tabular-nums">140</span>
        </ProgressRing>
      ),
    },
  ],
  "arcClassName / color": [
    {
      label: "token del tema",
      node: (
        <ProgressRing
          value={70}
          size={56}
          thickness={4}
          arcClassName="stroke-success"
        >
          <span className="text-[11px] font-semibold tabular-nums">70%</span>
        </ProgressRing>
      ),
    },
    {
      label: "acento de entidad",
      node: (
        <ProgressRing value={70} size={56} thickness={4} color="#0f766e">
          <span className="text-[11px] font-semibold tabular-nums">70%</span>
        </ProgressRing>
      ),
    },
  ],
}
