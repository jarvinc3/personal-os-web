import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  EllipsisVerticalIcon,
  PencilIcon,
} from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import { Button } from "@/src/shared/components/ui/button"
import { ButtonGroup } from "@/src/shared/components/ui/button-group"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const buttonGroupDemos: readonly GalleryDemoItem[] = [
  {
    label: "Horizontal y vertical",
    code: `
<div className="flex flex-wrap items-center gap-3">
  <ButtonGroup>
    <Button variant="outline" onClick={() => simulatedTap("Editar")}>
      <PencilIcon />
      Editar
    </Button>
    <Button variant="outline" onClick={() => simulatedTap("Más")}>
      <EllipsisVerticalIcon />
    </Button>
  </ButtonGroup>
  <ButtonGroup orientation="vertical">
    <Button variant="outline" onClick={() => simulatedTap("Subir")}>
      <ArrowUpRightIcon />
      Subir
    </Button>
    <Button variant="outline" onClick={() => simulatedTap("Bajar")}>
      <ArrowDownLeftIcon />
      Bajar
    </Button>
  </ButtonGroup>
</div>
`,
    node: (
      <div className="flex flex-wrap items-center gap-3">
        <ButtonGroup>
          <Button variant="outline" onClick={() => simulatedTap("Editar")}>
            <PencilIcon />
            Editar
          </Button>
          <Button variant="outline" onClick={() => simulatedTap("Más")}>
            <EllipsisVerticalIcon />
          </Button>
        </ButtonGroup>
        <ButtonGroup orientation="vertical">
          <Button variant="outline" onClick={() => simulatedTap("Subir")}>
            <ArrowUpRightIcon />
            Subir
          </Button>
          <Button variant="outline" onClick={() => simulatedTap("Bajar")}>
            <ArrowDownLeftIcon />
            Bajar
          </Button>
        </ButtonGroup>
      </div>
    ),
  },
]

export const buttonGroupVariantDemos: GalleryVariantGroupDemos = {
  orientation: [
    {
      label: "horizontal",
      node: (
        <ButtonGroup>
          <Button variant="outline">
            <PencilIcon />
            Editar
          </Button>
          <Button variant="outline" aria-label="Más acciones">
            <EllipsisVerticalIcon />
          </Button>
        </ButtonGroup>
      ),
    },
    {
      label: "vertical",
      node: (
        <ButtonGroup orientation="vertical">
          <Button variant="outline">
            <ArrowUpRightIcon />
            Subir
          </Button>
          <Button variant="outline">
            <ArrowDownLeftIcon />
            Bajar
          </Button>
        </ButtonGroup>
      ),
    },
  ],
}
