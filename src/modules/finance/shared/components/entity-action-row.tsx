"use client"

import type { ReactNode } from "react"

import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import {
  toRowContextActions,
  toSwipeActions,
} from "@/src/modules/finance/shared/lib/entity-actions"
import { RowContextMenu } from "@/src/shared/components/lists/row-context-menu"
import { SwipeActionRow } from "@/src/shared/components/lists/swipe-action-row"

type EntityActionRowProps = {
  options: readonly RecordOption[]
  /** Presente, el menú contextual agrega «Seleccionar» al final. */
  onSelectRow?: () => void
  children: ReactNode
  className?: string
}

/**
 * Envuelve la fila de una entidad con su menú contextual y sus acciones
 * rápidas al deslizar. Ambas salen de la misma lista de acciones.
 */
export function EntityActionRow({
  options,
  onSelectRow,
  children,
  className,
}: EntityActionRowProps) {
  const contextActions = toRowContextActions(options)
  const swipeActions = toSwipeActions(options)

  if (contextActions.length === 0 && !onSelectRow && !swipeActions) {
    return <>{children}</>
  }

  const row = (
    <RowContextMenu
      actions={contextActions}
      onSelectRow={onSelectRow}
      className={className}
    >
      {children}
    </RowContextMenu>
  )

  if (!swipeActions) {
    return row
  }

  return <SwipeActionRow actions={swipeActions}>{row}</SwipeActionRow>
}
