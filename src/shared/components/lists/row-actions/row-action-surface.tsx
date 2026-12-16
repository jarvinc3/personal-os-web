"use client"

import type { ReactNode } from "react"

import { RowContextMenu } from "@/src/shared/components/lists/row-context-menu"
import { SwipeActionRow } from "@/src/shared/components/lists/swipe-action-row"
import { swipeActionsFor, type RowAction } from "./row-actions"

type RowActionSurfaceProps = {
  actions: readonly RowAction[]
  /** Presente, el menú contextual agrega «Seleccionar» al final. */
  onSelectRow?: () => void
  className?: string
  children: ReactNode
}

/**
 * Envuelve una fila con su menú contextual y, si la entidad marca acciones
 * rápidas, con el gesto de deslizar. Ambos salen de la misma lista.
 */
export function RowActionSurface({
  actions,
  onSelectRow,
  className,
  children,
}: RowActionSurfaceProps) {
  const swipeActions = swipeActionsFor(actions)
  const content = swipeActions ? (
    <SwipeActionRow actions={swipeActions}>{children}</SwipeActionRow>
  ) : (
    children
  )

  if (actions.length === 0 && !onSelectRow) {
    return <>{content}</>
  }

  return (
    <RowContextMenu
      actions={actions}
      onSelectRow={onSelectRow}
      className={className}
    >
      {content}
    </RowContextMenu>
  )
}
