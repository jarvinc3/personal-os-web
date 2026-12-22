"use client"

import { SquareCheckBigIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import { selectionCountLabel } from "@/src/shared/components/shell/selection-action-bar"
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
 * Contenido del tab bar en modo selección en dos líneas: arriba la cuenta con
 * su icono y abajo las acciones. En anchos chicos las acciones son solo icono
 * con `aria-label` y `title`; desde `min-[520px]` muestran su texto. La cápsula
 * nunca crece más que el ancho disponible.
 */
export function TabBarSelectionActions({
  selection,
}: TabBarSelectionActionsProps) {
  const countLabel = selectionCountLabel(selection.count)
  const actionColumns = Math.max(selection.actions.length, 1)

  return (
    <div
      role="group"
      aria-label="Acciones de la selección"
      className="flex min-w-0 flex-col gap-1 p-1.5"
    >
      <div className="flex min-w-0 items-center gap-1.5 px-1.5">
        <SquareCheckBigIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
        <p
          aria-live="polite"
          aria-atomic="true"
          className="flex min-w-0 items-center text-xs font-semibold tabular-nums min-[360px]:text-sm"
        >
          <span aria-hidden="true" className="min-[360px]:hidden">
            {selection.count}
          </span>
          <span className="hidden whitespace-nowrap min-[360px]:inline">
            {countLabel}
          </span>
          <span className="sr-only min-[360px]:hidden">{countLabel}</span>
        </p>
      </div>

      <div
        className="grid min-w-0 gap-1"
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
              className="h-9 min-w-9 rounded-full px-0 min-[520px]:px-2.5"
            >
              <Icon
                aria-hidden="true"
                className={cn(
                  "size-4 shrink-0",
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
