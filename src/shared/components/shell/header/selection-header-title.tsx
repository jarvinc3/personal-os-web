"use client"

import { SquareCheckBigIcon } from "lucide-react"

import { selectionCountLabel } from "@/src/shared/components/shell/selection-action-bar"

type SelectionHeaderTitleProps = {
  count: number
  /** Línea breve bajo la cuenta, como el pendiente de los cobros elegidos. */
  detail?: string
}

/**
 * Título del header mientras la vista está en modo selección: reemplaza el
 * nombre de la pantalla por la cuenta con su icono. El detalle opcional queda
 * debajo, en un tamaño secundario.
 */
export function SelectionHeaderTitle({
  count,
  detail,
}: SelectionHeaderTitleProps) {
  const label = selectionCountLabel(count)

  return (
    <div
      className="flex min-w-0 items-center gap-2"
      aria-live="polite"
      aria-atomic="true"
    >
      <SquareCheckBigIcon
        aria-hidden="true"
        className="size-5 shrink-0 text-muted-foreground"
      />
      <span className="flex min-w-0 flex-col">
        <span className="truncate">{label}</span>
        {detail ? (
          <span className="truncate text-xs font-normal text-muted-foreground">
            {detail}
          </span>
        ) : null}
      </span>
    </div>
  )
}
