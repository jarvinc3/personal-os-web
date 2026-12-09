import {
  Tool,
  ToolContent,
  ToolHeader,
} from "@/src/shared/components/ai-elements/tool"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const toolDemos: readonly GalleryDemoItem[] = [
  {
    label: "Grupo terminado y abierto",
    code: `
<Tool open>
  <ToolHeader title="Consulté 3 cosas" status="done" />
  <ToolContent>
    <p className="text-sm">
      Presupuestos, cuentas y tarjetas de diciembre.
    </p>
  </ToolContent>
</Tool>
`,
    node: (
      <Tool open>
        <ToolHeader title="Consulté 3 cosas" status="done" />
        <ToolContent>
          <p className="text-sm">
            Presupuestos, cuentas y tarjetas de diciembre.
          </p>
        </ToolContent>
      </Tool>
    ),
  },
]

export const toolVariantDemos: GalleryVariantGroupDemos = {
  status: [
    {
      label: "pending",
      node: (
        <Tool>
          <ToolHeader title="Aplicar el tope de Comida" status="pending" />
        </Tool>
      ),
    },
    {
      label: "running",
      node: (
        <Tool>
          <ToolHeader title="Aplicando el tope de Comida" status="running" />
        </Tool>
      ),
    },
    {
      label: "done",
      node: (
        <Tool>
          <ToolHeader title="Apliqué el tope de Comida" status="done" />
        </Tool>
      ),
    },
    {
      label: "error",
      node: (
        <Tool>
          <ToolHeader title="No pude aplicar el tope" status="error" />
        </Tool>
      ),
    },
  ],
}
