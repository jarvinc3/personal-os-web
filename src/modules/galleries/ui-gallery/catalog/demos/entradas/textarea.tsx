import { Textarea } from "@/src/shared/components/ui/textarea"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const textareaDemos: readonly GalleryDemoItem[] = [
  {
    label: "Normal y deshabilitado",
    code: `
<div className="flex w-full max-w-sm flex-col gap-3">
  <Textarea
    placeholder="Notas del movimiento"
    aria-label="Notas"
    rows={3}
  />
  <Textarea
    defaultValue="Sin cambios"
    disabled
    aria-label="Deshabilitado"
  />
</div>
`,
    node: (
      <div className="flex w-full max-w-sm flex-col gap-3">
        <Textarea
          placeholder="Notas del movimiento"
          aria-label="Notas"
          rows={3}
        />
        <Textarea
          defaultValue="Sin cambios"
          disabled
          aria-label="Deshabilitado"
        />
      </div>
    ),
  },
]

export const textareaVariantDemos: GalleryVariantGroupDemos = {
  rows: [
    { label: "2", node: <Textarea rows={2} placeholder="Notas" /> },
    { label: "3", node: <Textarea rows={3} placeholder="Notas" /> },
    { label: "4", node: <Textarea rows={4} placeholder="Notas" /> },
  ],
  states: [
    { label: "normal", node: <Textarea rows={3} placeholder="Notas" /> },
    {
      label: "invalid",
      node: <Textarea rows={3} defaultValue="Sin notas" aria-invalid />,
    },
    {
      label: "disabled",
      node: <Textarea rows={3} defaultValue="Sin cambios" disabled />,
    },
  ],
}
