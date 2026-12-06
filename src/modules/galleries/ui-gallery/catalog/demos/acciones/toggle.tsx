import { PencilIcon, PlusIcon, SaveIcon } from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import { Toggle } from "@/src/shared/components/ui/toggle"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const toggleDemos: readonly GalleryDemoItem[] = [
  {
    label: "Apagado, pulsado y deshabilitado",
    code: `
<div className="flex flex-wrap items-center gap-2">
  <Toggle
    aria-label="Añadir a favoritos"
    onClick={() => simulatedTap("Favorito")}
  >
    <PlusIcon />
  </Toggle>
  <Toggle defaultPressed aria-label="Favorito activo">
    <SaveIcon />
  </Toggle>
  <Toggle disabled aria-label="No disponible">
    <PencilIcon />
  </Toggle>
</div>
`,
    node: (
      <div className="flex flex-wrap items-center gap-2">
        <Toggle
          aria-label="Añadir a favoritos"
          onClick={() => simulatedTap("Favorito")}
        >
          <PlusIcon />
        </Toggle>
        <Toggle defaultPressed aria-label="Favorito activo">
          <SaveIcon />
        </Toggle>
        <Toggle disabled aria-label="No disponible">
          <PencilIcon />
        </Toggle>
      </div>
    ),
  },
]

export const toggleVariantDemos: GalleryVariantGroupDemos = {
  variant: [
    {
      label: "default",
      node: (
        <Toggle aria-label="Favorito">
          <SaveIcon />
        </Toggle>
      ),
    },
    {
      label: "outline",
      node: (
        <Toggle variant="outline" aria-label="Favorito">
          <SaveIcon />
        </Toggle>
      ),
    },
  ],
  size: [
    {
      label: "sm",
      node: (
        <Toggle size="sm" aria-label="Favorito pequeño">
          <SaveIcon />
        </Toggle>
      ),
    },
    {
      label: "default",
      node: (
        <Toggle aria-label="Favorito">
          <SaveIcon />
        </Toggle>
      ),
    },
    {
      label: "lg",
      node: (
        <Toggle size="lg" aria-label="Favorito grande">
          <SaveIcon />
        </Toggle>
      ),
    },
  ],
  states: [
    {
      label: "pressed",
      node: (
        <Toggle defaultPressed aria-label="Favorito activo">
          <SaveIcon />
        </Toggle>
      ),
    },
    {
      label: "unpressed",
      node: (
        <Toggle aria-label="Añadir a favoritos">
          <SaveIcon />
        </Toggle>
      ),
    },
    {
      label: "disabled",
      node: (
        <Toggle disabled aria-label="Favorito deshabilitado">
          <SaveIcon />
        </Toggle>
      ),
    },
  ],
}
