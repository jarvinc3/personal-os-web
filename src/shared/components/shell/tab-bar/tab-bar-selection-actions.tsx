"use client"

import { Button } from "@/src/shared/components/ui/button"
import { selectionCountLabel } from "@/src/shared/components/shell/selection-action-bar"
import type { TabBarSelectionMode } from "@/src/shared/context/tab-bar-context"

type TabBarSelectionActionsProps = {
  selection: TabBarSelectionMode
}

/**
 * Contenido del tab bar en modo selección: cuenta accesible + acciones.
 * En anchos chicos las acciones son solo icono con `aria-label` y `title`; desde
 * `sm` muestran su texto. La cápsula nunca crece más que el ancho disponible.
 */
export function TabBarSelectionActions({
  selection,
}: TabBarSelectionActionsProps) {
  const countLabel = selectionCountLabel(selection.count)

  return (
    <div
      role="group"
      aria-label="Acciones de la selección"
      className="flex min-w-0 items-center gap-1.5 p-1.5"
    >
      <p
        aria-live="polite"
        aria-atomic="true"
        className="flex shrink-0 items-center px-1.5 text-xs font-semibold tabular-nums min-[360px]:text-sm"
      >
        <span aria-hidden="true" className="min-[360px]:hidden">
          {selection.count}
        </span>
        <span className="hidden whitespace-nowrap min-[360px]:inline">
          {countLabel}
        </span>
        <span className="sr-only min-[360px]:hidden">{countLabel}</span>
      </p>

      <div className="flex min-w-0 items-center gap-1">
        {selection.actions.map((action) => {
          const Icon = action.icon
          return (
            <Button
              key={action.id}
              type="button"
              size="sm"
              variant="secondary"
              disabled={action.disabled}
              aria-label={action.label}
              title={action.label}
              onClick={action.onSelect}
              className="h-9 w-9 shrink-0 rounded-full px-0 sm:w-auto sm:px-2.5"
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <span className="hidden whitespace-nowrap sm:inline">
                {action.label}
              </span>
            </Button>
          )
        })}
      </div>
    </div>
  )
}
