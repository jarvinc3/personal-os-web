"use client"

import { useRef, type ReactNode } from "react"

import { useGridColumns } from "@/src/shared/components/forms/file-uploader/hooks/use-grid-columns"

type FileUploaderGridProps = {
  children: ReactNode
}

/** Cuadrícula de miniaturas cuyas columnas dependen del ancho disponible. */
export function FileUploaderGrid({ children }: FileUploaderGridProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const columns = useGridColumns(gridRef)

  return (
    <div
      ref={gridRef}
      className="grid gap-3"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {children}
    </div>
  )
}
