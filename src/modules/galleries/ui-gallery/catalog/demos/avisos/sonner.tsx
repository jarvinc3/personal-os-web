import { BellIcon, CircleCheckIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const sonnerDemos: readonly GalleryDemoItem[] = [
  {
    label: "Toast montado desde el host global",
    code: `
<Button
  size="sm"
  variant="outline"
  onClick={() => appToast.success({ text1: "Toast de Sonner" })}
>
  <CircleCheckIcon />
  Mostrar toast
</Button>
`,
    node: (
      <Button
        size="sm"
        variant="outline"
        onClick={() => appToast.success({ text1: "Toast de Sonner" })}
      >
        <CircleCheckIcon />
        Mostrar toast
      </Button>
    ),
  },
]

export const sonnerVariantDemos: GalleryVariantGroupDemos = {
  position: [
    {
      label: "top-center (configurado en el host)",
      node: (
        <Button
          size="sm"
          variant="outline"
          onClick={() => appToast.info({ text1: "Toast del host" })}
        >
          <BellIcon />
          Mostrar toast
        </Button>
      ),
    },
  ],
}
