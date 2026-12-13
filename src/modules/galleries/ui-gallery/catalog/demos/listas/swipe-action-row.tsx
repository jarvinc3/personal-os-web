import { useState } from "react"
import { ArchiveIcon, Trash2Icon, WalletIcon } from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import {
  SwipeActionRow,
  type SwipeActions,
} from "@/src/shared/components/lists/swipe-action-row"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

type DemoRow = {
  readonly id: string
  readonly title: string
  readonly caption: string
}

const ROWS: readonly DemoRow[] = [
  { id: "principal", title: "Cuenta principal", caption: "Banco Popular" },
  { id: "ahorros", title: "Ahorros", caption: "Banco BHD" },
]

const ARCHIVE_ACTION: SwipeActions[number] = {
  id: "archive",
  label: "Archivar",
  icon: ArchiveIcon,
  onSelect: () => {},
}

const DELETE_ACTION: SwipeActions[number] = {
  id: "delete",
  label: "Eliminar",
  icon: Trash2Icon,
  destructive: true,
  onSelect: () => {},
}

/** La card de ejemplo: lo que va dentro de la fila deslizable. */
function DemoCard({ row }: { row: DemoRow }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm">
      <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
        <WalletIcon aria-hidden="true" className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{row.title}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {row.caption}
        </span>
      </span>
    </div>
  )
}

type SwipeRowDemoProps = {
  withDelete?: boolean
}

/** La lista real con sus filas deslizables y el toast de deshacer. */
function SwipeRowDemo({ withDelete = false }: SwipeRowDemoProps) {
  const [rows, setRows] = useState(ROWS)

  function archiveRow(row: DemoRow): void {
    simulatedTap(`Archivar ${row.title}`)
  }

  function removeRow(row: DemoRow): void {
    setRows((current) => current.filter((candidate) => candidate.id !== row.id))
    showUndoToast(`${row.title} eliminada`, () =>
      setRows((current) => [row, ...current])
    )
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      {rows.map((row) => {
        const rowActions: SwipeActions = withDelete
          ? [
              { ...ARCHIVE_ACTION, onSelect: () => archiveRow(row) },
              { ...DELETE_ACTION, onSelect: () => removeRow(row) },
            ]
          : [{ ...ARCHIVE_ACTION, onSelect: () => archiveRow(row) }]

        return (
          <SwipeActionRow key={row.id} actions={rowActions}>
            <DemoCard row={row} />
          </SwipeActionRow>
        )
      })}

      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No quedan cuentas: pulsa «Deshacer» en el aviso para recuperarla.
        </p>
      ) : null}

      {withDelete ? (
        <p className="text-xs text-muted-foreground">
          Desliza una fila hacia la izquierda para ver sus dos acciones.
        </p>
      ) : null}
    </div>
  )
}

export const swipeActionRowDemos: readonly GalleryDemoItem[] = [
  {
    label: "Una acción rápida",
    code: `
<SwipeActionRow
  actions={[{ id: "archive", label: "Archivar", icon: ArchiveIcon, onSelect: archive }]}
>
  <AccountCard account={account} />
</SwipeActionRow>
`,
    node: <SwipeRowDemo withDelete={false} />,
  },
  {
    label: "Dos acciones, y deshacer al eliminar",
    code: `
<SwipeActionRow
  actions={[
    { id: "archive", label: "Archivar", icon: ArchiveIcon, onSelect: archive },
    { id: "delete", label: "Eliminar", icon: Trash2Icon, destructive: true, onSelect: remove },
  ]}
>
  <AccountCard account={account} />
</SwipeActionRow>
`,
    node: <SwipeRowDemo withDelete />,
  },
]

export const swipeActionRowVariantDemos: GalleryVariantGroupDemos = {
  actions: [
    { label: "una", node: <SwipeRowDemo withDelete={false} /> },
    { label: "dos", node: <SwipeRowDemo withDelete /> },
  ],
  gesture: [
    {
      label: "deslizar y volver",
      node: <SwipeRowDemo withDelete={false} />,
    },
    {
      label: "tocar fuera",
      node: <SwipeRowDemo withDelete={false} />,
    },
  ],
  states: [
    {
      label: "cerrada",
      node: <SwipeRowDemo withDelete={false} />,
    },
    {
      label: "abierta",
      node: <SwipeRowDemo />,
    },
    {
      label: "con el toast de deshacer",
      node: <SwipeRowDemo withDelete />,
    },
  ],
}
