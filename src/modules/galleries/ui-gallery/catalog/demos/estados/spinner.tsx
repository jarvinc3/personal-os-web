import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const spinnerDemos: readonly GalleryDemoItem[] = [
  {
    label: "Dentro de un botón",
    code: `
<Button disabled size="sm">
  <Spinner />
  Cargando
</Button>
`,
    node: (
      <Button disabled size="sm">
        <Spinner />
        Cargando
      </Button>
    ),
  },
]

export const spinnerVariantDemos: GalleryVariantGroupDemos = {
  className: [
    {
      label: "en un botón",
      node: (
        <Button disabled size="sm">
          <Spinner />
          Cargando
        </Button>
      ),
    },
    {
      label: "tamaño y color del contexto",
      node: <Spinner className="size-6 text-primary" />,
    },
  ],
}
