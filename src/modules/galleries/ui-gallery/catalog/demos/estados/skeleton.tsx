import { Skeleton } from "@/src/shared/components/ui/skeleton"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const skeletonDemos: readonly GalleryDemoItem[] = [
  {
    label: "Línea y bloque",
    code: `
<div className="flex w-full flex-col gap-2">
  <Skeleton className="h-4 w-32" />
  <Skeleton className="h-20 w-full rounded-2xl" />
</div>
`,
    node: (
      <div className="flex w-full flex-col gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-20 w-full rounded-2xl" />
      </div>
    ),
  },
]

export const skeletonVariantDemos: GalleryVariantGroupDemos = {
  className: [
    {
      label: "línea",
      node: <Skeleton className="h-4 w-32" />,
    },
    {
      label: "bloque",
      node: <Skeleton className="h-20 w-full max-w-sm rounded-2xl" />,
    },
    {
      label: "círculo",
      node: <Skeleton className="size-10 rounded-full" />,
    },
  ],
}
