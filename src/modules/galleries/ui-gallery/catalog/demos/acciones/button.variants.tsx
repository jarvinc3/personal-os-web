import {
  EllipsisVerticalIcon,
  PencilIcon,
  PlusIcon,
  SaveIcon,
  Trash2Icon,
} from "lucide-react"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"

import type { GalleryVariantGroupDemos } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const buttonVariantDemos: GalleryVariantGroupDemos = {
  variant: [
    { label: "default", node: <Button>Guardar</Button> },
    {
      label: "outline",
      node: (
        <Button variant="outline">
          <PencilIcon />
          Editar
        </Button>
      ),
    },
    {
      label: "secondary",
      node: (
        <Button variant="secondary">
          <PlusIcon />
          Agregar
        </Button>
      ),
    },
    {
      label: "ghost",
      node: (
        <Button variant="ghost">
          <EllipsisVerticalIcon />
          Más
        </Button>
      ),
    },
    {
      label: "destructive",
      node: (
        <Button variant="destructive">
          <Trash2Icon />
          Eliminar
        </Button>
      ),
    },
    {
      label: "link",
      node: <Button variant="link">Ver detalle</Button>,
    },
  ],
  size: [
    {
      label: "xs",
      node: (
        <Button size="xs">
          <PlusIcon />
          Extra pequeño
        </Button>
      ),
    },
    {
      label: "sm",
      node: (
        <Button size="sm">
          <PlusIcon />
          Pequeño
        </Button>
      ),
    },
    {
      label: "default",
      node: (
        <Button>
          <PlusIcon />
          Mediano
        </Button>
      ),
    },
    {
      label: "lg",
      node: (
        <Button size="lg">
          <PlusIcon />
          Grande
        </Button>
      ),
    },
    {
      label: "icon",
      node: (
        <Button size="icon" aria-label="Más acciones">
          <EllipsisVerticalIcon />
        </Button>
      ),
    },
    {
      label: "icon-xs",
      node: (
        <Button size="icon-xs" aria-label="Más acciones">
          <EllipsisVerticalIcon />
        </Button>
      ),
    },
    {
      label: "icon-sm",
      node: (
        <Button size="icon-sm" aria-label="Editar">
          <PencilIcon />
        </Button>
      ),
    },
    {
      label: "icon-lg",
      node: (
        <Button size="icon-lg" variant="destructive" aria-label="Eliminar">
          <Trash2Icon />
        </Button>
      ),
    },
  ],
  states: [
    { label: "normal", node: <Button>Guardar</Button> },
    {
      label: "pending",
      node: (
        <Button disabled>
          <Spinner />
          Guardando
        </Button>
      ),
    },
    {
      label: "disabled",
      node: (
        <Button variant="outline" disabled>
          <SaveIcon />
          Deshabilitado
        </Button>
      ),
    },
  ],
}
