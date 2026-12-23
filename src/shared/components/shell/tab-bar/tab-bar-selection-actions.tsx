"use client"

import { Button } from "@/src/shared/components/ui/button"
import type {
  TabBarSelectionMode,
  TabBarSelectionTone,
} from "@/src/shared/context/tab-bar-context"
import { cn } from "@/src/shared/lib/utils"

const TONE_CLASS: Record<TabBarSelectionTone, string> = {
  success: "text-success",
  warning: "text-warning",
  info: "text-info",
  danger: "text-destructive",
}

type TabBarSelectionActionsProps = {
  selection: TabBarSelectionMode
}

/**
 * Acciones del tab bar en modo selección. La cuenta y su icono viven en el
 * header; aquí solo quedan los botones. En anchos chicos son solo icono con
 * `aria-label` y `title`; desde `min-[520px]` muestran su texto. La cápsula
 * nunca crece más que el ancho disponible.
 */
export function TabBarSelectionActions({
  selection,
}: TabBarSelectionActionsProps) {
  const actionColumns = Math.max(selection.actions.length, 1)

  return (
    <div
      role="group"
      aria-label="Acciones de la selección"
      className="flex min-w-0 items-center p-2"
    >
      <div
        className="grid min-w-0 gap-2"
        style={{
          gridTemplateColumns: `repeat(${actionColumns}, minmax(0, 1fr))`,
        }}
      >
        {selection.actions.map((action) => {
          const Icon = action.icon
          return (
            <Button
              key={action.id}
              type="button"
              size="sm"
              variant={action.variant ?? "outline"}
              disabled={action.disabled}
              aria-label={action.label}
              title={action.label}
              onClick={action.onSelect}
              className="size-12 rounded-full px-0 min-[520px]:w-auto min-[520px]:px-3"
            >
              <Icon
                aria-hidden="true"
                className={cn(
                  "size-5 shrink-0",
                  action.tone ? TONE_CLASS[action.tone] : undefined,
                  action.iconClassName
                )}
              />
              <span className="hidden whitespace-nowrap min-[520px]:inline">
                {action.label}
              </span>
            </Button>
          )
        })}
      </div>
    </div>
  )
}
