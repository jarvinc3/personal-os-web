import { Input } from "@/src/shared/components/ui/input"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const inputDemos: readonly GalleryDemoItem[] = [
  {
    label: "Normal, con error y deshabilitado",
    code: `
<div className="flex w-full max-w-sm flex-col gap-3">
  <Input
    placeholder="Nombre de la etiqueta"
    aria-label="Nombre de la etiqueta"
  />
  <Input
    defaultValue="Sin nombre"
    aria-invalid
    aria-label="Nombre con error"
  />
  <Input
    defaultValue="Cuenta archivada"
    disabled
    aria-label="Deshabilitado"
  />
</div>
`,
    node: (
      <div className="flex w-full max-w-sm flex-col gap-3">
        <Input
          placeholder="Nombre de la etiqueta"
          aria-label="Nombre de la etiqueta"
        />
        <Input
          defaultValue="Sin nombre"
          aria-invalid
          aria-label="Nombre con error"
        />
        <Input
          defaultValue="Cuenta archivada"
          disabled
          aria-label="Deshabilitado"
        />
      </div>
    ),
  },
]

export const inputVariantDemos: GalleryVariantGroupDemos = {
  type: [
    { label: "text", node: <Input type="text" defaultValue="Comercio" /> },
    {
      label: "email",
      node: <Input type="email" placeholder="nombre@ejemplo.com" />,
    },
    {
      label: "password",
      node: <Input type="password" defaultValue="clave-de-ejemplo" />,
    },
    {
      label: "search",
      node: <Input type="search" placeholder="Buscar" />,
    },
    { label: "number", node: <Input type="number" defaultValue={12} /> },
  ],
  states: [
    {
      label: "normal",
      node: <Input placeholder="Nombre de la etiqueta" />,
    },
    {
      label: "invalid",
      node: <Input defaultValue="Sin nombre" aria-invalid />,
    },
    {
      label: "disabled",
      node: <Input defaultValue="Cuenta archivada" disabled />,
    },
  ],
}
