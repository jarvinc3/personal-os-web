import { PencilIcon, Trash2Icon } from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/src/shared/components/ui/context-menu"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

/** La card de ejemplo: lo que se mantiene presionado. */
function MenuCard({ title, caption }: { title: string; caption: string }) {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-3 shadow-sm">
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs text-muted-foreground">{caption}</p>
    </div>
  )
}

function ContextMenuExample({
  withDestructive,
}: {
  withDestructive?: boolean
}) {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="block cursor-context-menu select-none">
        <MenuCard
          title="Cuenta principal"
          caption="Clic derecho o mantener presionado"
        />
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onClick={() => simulatedTap("Editar")}>
          <PencilIcon aria-hidden="true" />
          Editar
        </ContextMenuItem>
        {withDestructive ? <ContextMenuSeparator /> : null}
        {withDestructive ? (
          <ContextMenuItem
            variant="destructive"
            onClick={() => simulatedTap("Eliminar")}
          >
            <Trash2Icon aria-hidden="true" />
            Eliminar
          </ContextMenuItem>
        ) : null}
      </ContextMenuContent>
    </ContextMenu>
  )
}

export const contextMenuDemos: readonly GalleryDemoItem[] = [
  {
    label: "Acciones de una card",
    code: `
<ContextMenu>
  <ContextMenuTrigger className="block select-none">
    <AccountCard account={account} />
  </ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem onClick={edit}>Editar</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
`,
    node: <ContextMenuExample />,
  },
  {
    label: "Con separador y la acción destructiva al final",
    code: `
<ContextMenuContent>
  <ContextMenuItem onClick={edit}>Editar</ContextMenuItem>
  <ContextMenuSeparator />
  <ContextMenuItem variant="destructive" onClick={remove}>Eliminar</ContextMenuItem>
</ContextMenuContent>
`,
    node: <ContextMenuExample withDestructive />,
  },
]

export const contextMenuVariantDemos: GalleryVariantGroupDemos = {
  items: [
    { label: "una acción", node: <ContextMenuExample /> },
    {
      label: "con la destructiva",
      node: <ContextMenuExample withDestructive />,
    },
  ],
  states: [
    {
      label: "cerrado",
      node: <ContextMenuExample />,
    },
  ],
}
