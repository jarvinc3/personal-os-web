"use client"

import type { LucideIcon } from "lucide-react"
import { SquareDashedMousePointerIcon } from "lucide-react"
import type { ReactNode } from "react"

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/src/shared/components/ui/context-menu"
import { cn } from "@/src/shared/lib/utils"

/** Una acción de la card, la misma que usa su detalle. */
export type RowContextAction = {
  readonly id: string
  readonly label: string
  readonly icon: LucideIcon
  readonly destructive?: boolean
  readonly disabled?: boolean
  readonly onSelect: () => void
}

export type RowContextMenuProps = {
  actions: readonly RowContextAction[]
  /** Presente, el menú agrega «Seleccionar» al final para empezar la selección. */
  onSelectRow?: () => void
  children: ReactNode
  className?: string
}

/**
 * Envuelve la card de una lista y abre su menú de acciones al mantenerla
 * presionada en móvil o con clic derecho en escritorio. La card se resalta
 * mientras el menú está abierto y se hunde un poco mientras se presiona; el
 * callout nativo de iOS y la selección de texto quedan apagados.
 */
export function RowContextMenu({
  actions,
  onSelectRow,
  children,
  className,
}: RowContextMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger
        className={cn(
          "block rounded-2xl transition-transform select-none [-webkit-touch-callout:none] data-[popup-open]:bg-muted data-[popup-open]:ring-2 data-[popup-open]:ring-ring data-[pressed]:scale-[0.99]",
          className
        )}
      >
        {children}
      </ContextMenuTrigger>

      <ContextMenuContent>
        {actions.map((action) => {
          const Icon = action.icon
          return (
            <ContextMenuItem
              key={action.id}
              disabled={action.disabled}
              variant={action.destructive ? "destructive" : "default"}
              onClick={action.onSelect}
            >
              <Icon aria-hidden="true" />
              {action.label}
            </ContextMenuItem>
          )
        })}

        {actions.length > 0 && onSelectRow ? <ContextMenuSeparator /> : null}

        {onSelectRow ? (
          <ContextMenuItem onClick={onSelectRow}>
            <SquareDashedMousePointerIcon aria-hidden="true" />
            Seleccionar
          </ContextMenuItem>
        ) : null}
      </ContextMenuContent>
    </ContextMenu>
  )
}
