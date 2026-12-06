import { BellIcon } from "lucide-react"

import {
  Marker,
  MarkerContent,
  MarkerIcon,
} from "@/src/shared/components/ui/marker"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const markerDemos: readonly GalleryDemoItem[] = [
  {
    label: "Con icono, separador y borde",
    code: `
<div className="flex w-full flex-col gap-4">
  <Marker>
    <MarkerIcon>
      <BellIcon />
    </MarkerIcon>
    <MarkerContent>Sincronización en curso</MarkerContent>
  </Marker>
  <Marker variant="separator">
    <MarkerContent>Hoy</MarkerContent>
  </Marker>
  <Marker variant="border">
    <MarkerContent>Importado del correo</MarkerContent>
  </Marker>
</div>
`,
    node: (
      <div className="flex w-full flex-col gap-4">
        <Marker>
          <MarkerIcon>
            <BellIcon />
          </MarkerIcon>
          <MarkerContent>Sincronización en curso</MarkerContent>
        </Marker>
        <Marker variant="separator">
          <MarkerContent>Hoy</MarkerContent>
        </Marker>
        <Marker variant="border">
          <MarkerContent>Importado del correo</MarkerContent>
        </Marker>
      </div>
    ),
  },
]

export const markerVariantDemos: GalleryVariantGroupDemos = {
  variant: [
    {
      label: "default",
      node: (
        <Marker className="max-w-sm">
          <MarkerIcon>
            <BellIcon />
          </MarkerIcon>
          <MarkerContent>Sincronización en curso</MarkerContent>
        </Marker>
      ),
    },
    {
      label: "separator",
      node: (
        <Marker variant="separator" className="max-w-sm">
          <MarkerContent>Hoy</MarkerContent>
        </Marker>
      ),
    },
    {
      label: "border",
      node: (
        <Marker variant="border" className="max-w-sm">
          <MarkerContent>Importado del correo</MarkerContent>
        </Marker>
      ),
    },
  ],
}
