"use client"

import { useCallback, useEffect, useRef, useState, type DragEvent } from "react"

type UseFileDropInput = {
  disabled: boolean
  onFiles: (files: readonly File[]) => void
}

type FileDropHandlers = {
  onDragEnter: (event: DragEvent<HTMLElement>) => void
  onDragOver: (event: DragEvent<HTMLElement>) => void
  onDragLeave: (event: DragEvent<HTMLElement>) => void
  onDrop: (event: DragEvent<HTMLElement>) => void
}

type FileDropState = {
  isDragging: boolean
  dropHandlers: FileDropHandlers
}

/**
 * Arrastrar y soltar sobre la zona. Cuenta las entradas y salidas porque el
 * arrastre pasa por los hijos y dispara un `dragleave` en cada uno.
 */
export function useFileDrop({
  disabled,
  onFiles,
}: UseFileDropInput): FileDropState {
  const [isDragging, setIsDragging] = useState(false)
  const dragDepth = useRef(0)
  const onFilesRef = useRef(onFiles)

  useEffect(() => {
    onFilesRef.current = onFiles
  })

  const onDragEnter = useCallback(
    (event: DragEvent<HTMLElement>) => {
      if (disabled) {
        return
      }
      event.preventDefault()
      dragDepth.current += 1
      setIsDragging(true)
    },
    [disabled]
  )

  const onDragOver = useCallback(
    (event: DragEvent<HTMLElement>) => {
      event.preventDefault()
      event.dataTransfer.dropEffect = disabled ? "none" : "copy"
    },
    [disabled]
  )

  const onDragLeave = useCallback((event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) {
      setIsDragging(false)
    }
  }, [])

  const onDrop = useCallback(
    (event: DragEvent<HTMLElement>) => {
      event.preventDefault()
      dragDepth.current = 0
      setIsDragging(false)
      if (disabled) {
        return
      }
      onFilesRef.current(Array.from(event.dataTransfer.files))
    },
    [disabled]
  )

  return {
    isDragging,
    dropHandlers: { onDragEnter, onDragOver, onDragLeave, onDrop },
  }
}
