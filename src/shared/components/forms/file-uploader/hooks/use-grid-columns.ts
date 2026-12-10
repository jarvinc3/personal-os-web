"use client"

import { useEffect, useState, type RefObject } from "react"

const NARROW_MAX_WIDTH = 420
const WIDE_MIN_WIDTH = 640

/**
 * Columnas de la cuadrícula según el ancho del contenedor, no de la ventana:
 * el mismo bloque sirve dentro de una hoja estrecha y a pantalla completa.
 */
export function useGridColumns(ref: RefObject<HTMLElement | null>): number {
  const [columns, setColumns] = useState(2)

  useEffect(() => {
    const element = ref.current
    if (!element) {
      return
    }
    function update(width: number): void {
      if (width >= WIDE_MIN_WIDTH) {
        setColumns(4)
        return
      }
      setColumns(width >= NARROW_MAX_WIDTH ? 3 : 2)
    }
    update(element.getBoundingClientRect().width)
    const observer = new ResizeObserver((records) => {
      const record = records[0]
      if (record) {
        update(record.contentRect.width)
      }
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  return columns
}
