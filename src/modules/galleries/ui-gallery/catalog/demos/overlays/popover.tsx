import { SettingsIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/src/shared/components/ui/popover"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

function PopoverExample({
  side,
  align,
}: {
  side: "top" | "bottom" | "left" | "right"
  align: "start" | "center" | "end"
}) {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        <SettingsIcon />
        Ajustes rápidos
      </PopoverTrigger>
      <PopoverContent side={side} align={align}>
        <PopoverHeader>
          <PopoverTitle>Densidad de la lista</PopoverTitle>
          <PopoverDescription>Se aplica solo a esta vista.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  )
}

export const popoverDemos: readonly GalleryDemoItem[] = [
  {
    label: "Panel de un ajuste",
    code: `
<Popover>
  <PopoverTrigger render={<Button variant="outline" />}>
    <SettingsIcon />
    Ajustes rápidos
  </PopoverTrigger>
  <PopoverContent>
    <PopoverHeader>
      <PopoverTitle>Densidad de la lista</PopoverTitle>
      <PopoverDescription>
        Se aplica solo a esta vista.
      </PopoverDescription>
    </PopoverHeader>
    <p className="text-sm text-muted-foreground">
      Un ajuste puntual cabe aquí.
    </p>
  </PopoverContent>
</Popover>
`,
    node: (
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          <SettingsIcon />
          Ajustes rápidos
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Densidad de la lista</PopoverTitle>
            <PopoverDescription>
              Se aplica solo a esta vista.
            </PopoverDescription>
          </PopoverHeader>
          <p className="text-sm text-muted-foreground">
            Un ajuste puntual cabe aquí.
          </p>
        </PopoverContent>
      </Popover>
    ),
  },
]

export const popoverVariantDemos: GalleryVariantGroupDemos = {
  "side / align": [
    { label: "top start", node: <PopoverExample side="top" align="start" /> },
    {
      label: "bottom end",
      node: <PopoverExample side="bottom" align="end" />,
    },
    {
      label: "left center",
      node: <PopoverExample side="left" align="center" />,
    },
    {
      label: "right center",
      node: <PopoverExample side="right" align="center" />,
    },
  ],
}
