import { PencilIcon, Trash2Icon } from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import {
  RowContextMenu,
  type RowContextAction,
} from "@/src/shared/components/lists/row-context-menu"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

const EDIT_ACTION: RowContextAction = {
  id: "edit",
  label: "Editar",
  icon: PencilIcon,
  onSelect: () => simulatedTap("Editar el cobro"),
}

const DELETE_ACTION: RowContextAction = {
  id: "delete",
  label: "Eliminar",
  icon: Trash2Icon,
  destructive: true,
  onSelect: () => simulatedTap("Eliminar el cobro"),
}

/** La card de ejemplo: lo que se mantiene presionado. */
function DemoCard() {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-3 shadow-sm">
      <p className="text-sm font-medium">Ana Pérez</p>
      <p className="text-xs text-muted-foreground">
        Clic derecho o mantener presionado
      </p>
    </div>
  )
}

function RowContextMenuDemo({
  actions,
}: {
  actions: readonly RowContextAction[]
}) {
  return (
    <RowContextMenu
      actions={actions}
      onSelectRow={() => simulatedTap("Seleccionar el cobro")}
    >
      <DemoCard />
    </RowContextMenu>
  )
}

export const rowContextMenuDemos: readonly GalleryDemoItem[] = [
  {
    label: "Acciones de la card y «Seleccionar»",
    code: `
<RowContextMenu
  actions={[
    { id: "edit", label: "Editar", icon: PencilIcon, onSelect: edit },
    { id: "delete", label: "Eliminar", icon: Trash2Icon, destructive: true, onSelect: remove },
  ]}
  onSelectRow={() => selectOnly(receivable.id)}
>
  <ReceivableCard receivable={receivable} />
</RowContextMenu>
`,
    node: <RowContextMenuDemo actions={[EDIT_ACTION, DELETE_ACTION]} />,
  },
  {
    label: "Solo «Seleccionar»",
    code: `
<RowContextMenu actions={[]} onSelectRow={() => selectOnly(receivable.id)}>
  <ReceivableCard receivable={receivable} />
</RowContextMenu>
`,
    node: <RowContextMenuDemo actions={[]} />,
  },
]

export const rowContextMenuVariantDemos: GalleryVariantGroupDemos = {
  actions: [
    {
      label: "las de la card",
      node: <RowContextMenuDemo actions={[EDIT_ACTION, DELETE_ACTION]} />,
    },
    { label: "ninguna", node: <RowContextMenuDemo actions={[]} /> },
  ],
  states: [
    { label: "cerrado", node: <RowContextMenuDemo actions={[EDIT_ACTION]} /> },
    {
      label: "abierto",
      node: <RowContextMenuDemo actions={[EDIT_ACTION, DELETE_ACTION]} />,
    },
    {
      label: "con una acción deshabilitada",
      node: (
        <RowContextMenuDemo
          actions={[{ ...EDIT_ACTION, disabled: true }, DELETE_ACTION]}
        />
      ),
    },
  ],
}
