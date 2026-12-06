import { PencilIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/src/shared/components/ui/tooltip"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

function TooltipExample({
  side,
}: {
  side: "top" | "bottom" | "left" | "right"
}) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" size="icon" />}>
          <PencilIcon />
          <span className="sr-only">Editar</span>
        </TooltipTrigger>
        <TooltipContent side={side}>Editar</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export const tooltipDemos: readonly GalleryDemoItem[] = [
  {
    label: "Sobre un botón de icono",
    code: `
<TooltipProvider>
  <Tooltip>
    <TooltipTrigger render={<Button variant="outline" size="icon" />}>
      <PencilIcon />
      <span className="sr-only">Editar</span>
    </TooltipTrigger>
    <TooltipContent>Editar</TooltipContent>
  </Tooltip>
</TooltipProvider>
`,
    node: (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger render={<Button variant="outline" size="icon" />}>
            <PencilIcon />
            <span className="sr-only">Editar</span>
          </TooltipTrigger>
          <TooltipContent>Editar</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    ),
  },
]

export const tooltipVariantDemos: GalleryVariantGroupDemos = {
  "side / align": [
    { label: "top", node: <TooltipExample side="top" /> },
    { label: "bottom", node: <TooltipExample side="bottom" /> },
    { label: "left", node: <TooltipExample side="left" /> },
    { label: "right", node: <TooltipExample side="right" /> },
  ],
}
