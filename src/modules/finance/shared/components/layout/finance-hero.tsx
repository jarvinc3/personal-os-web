import type { ReactNode } from "react"

import { cn } from "@/src/shared/lib/utils"

const GRID_ROWS = 14
const GRID_COLUMNS = 30
const GRID_ROW_STEP = 28
const GRID_COLUMN_STEP = 35

type FinanceHeroProps = {
  children?: ReactNode
  /** Control opcional en la esquina superior derecha (por ejemplo, la moneda). */
  corner?: ReactNode
  className?: string
}

function FinanceHeroGridPattern() {
  return (
    <div className="absolute inset-0 overflow-hidden opacity-[0.35]">
      {Array.from({ length: GRID_ROWS }, (_, row) => (
        <div
          key={`row-${row}`}
          className="absolute right-0 left-0 border-t border-border"
          style={{ top: row * GRID_ROW_STEP }}
        />
      ))}
      {Array.from({ length: GRID_COLUMNS }, (_, col) => (
        <div
          key={`col-${col}`}
          className="absolute top-0 bottom-0 border-l border-border"
          style={{ left: col * GRID_COLUMN_STEP }}
        />
      ))}
    </div>
  )
}

/**
 * Armazón de la cabecera de una vista de Finanzas: fondo de grid, un control
 * opcional en la esquina y la columna centrada con rótulo, importe y acciones.
 */
export function FinanceHero({ children, corner, className }: FinanceHeroProps) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <FinanceHeroGridPattern />
      {corner ? (
        <div className="absolute top-3 right-3 z-10">{corner}</div>
      ) : null}
      <div className="relative flex w-full flex-col gap-3 px-4 pt-4 pb-6">
        {children}
      </div>
    </div>
  )
}
