import type { ReactNode } from "react"

type FinanceHeroActionsProps = {
  children?: ReactNode
  /** Nombre del grupo para el lector de pantalla. */
  label?: string
}

/**
 * Grupo segmentado al pie de la cabecera. Reparte el ancho entre sus hijos y se
 * esconde solo cuando ninguno se pinta.
 */
export function FinanceHeroActions({
  children,
  label,
}: FinanceHeroActionsProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="grid auto-cols-fr grid-flow-col gap-0.5 overflow-hidden rounded-2xl border border-border empty:hidden"
    >
      {children}
    </div>
  )
}
