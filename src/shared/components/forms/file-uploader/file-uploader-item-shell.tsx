"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

import { cn } from "@/src/shared/lib/utils"

const LEAVE_DURATION_MS = 220

type FileUploaderItemShellProps = {
  /** Recibe la orden de salir: anima y después quita el archivo. */
  children: (dismiss: () => void) => ReactNode
  onRemove: () => void
  className?: string
}

/** Entrada y salida de un elemento de la lista, antes de quitarlo de verdad. */
export function FileUploaderItemShell({
  children,
  onRemove,
  className,
}: FileUploaderItemShellProps) {
  const [isMounted, setIsMounted] = useState(false)
  const [isLeaving, setIsLeaving] = useState(false)
  const onRemoveRef = useRef(onRemove)

  useEffect(() => {
    onRemoveRef.current = onRemove
  })

  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    if (!isLeaving) {
      return
    }
    // El callback cambia de identidad en cada render: se lee al disparar, así el
    // temporizador no se reinicia y el archivo no se quita dos veces.
    const timer = window.setTimeout(
      () => onRemoveRef.current(),
      LEAVE_DURATION_MS
    )
    return () => window.clearTimeout(timer)
  }, [isLeaving])

  function dismiss(): void {
    setIsLeaving(true)
  }

  const isVisible = isMounted && !isLeaving

  return (
    <div
      className={cn(
        "transition-all duration-300 ease-out motion-reduce:transition-none",
        isVisible
          ? "translate-y-0 scale-100 opacity-100 blur-none"
          : "translate-y-2 scale-95 opacity-0 blur-[2px]",
        className
      )}
    >
      {children(dismiss)}
    </div>
  )
}
