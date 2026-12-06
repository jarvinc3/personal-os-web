"use client"

import { useEffect, type RefObject } from "react"

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

type UseAgentChatFocusTrapOptions = {
  isMobile: boolean
  composerSlot: HTMLElement | null
  secondaryModalOpen: boolean
  onClose: () => void
  panelRef: RefObject<HTMLElement | null>
  inputRef: RefObject<HTMLTextAreaElement | null>
}

/**
 * Foco, bloqueo del scroll y teclado del panel móvil. El composer vive en el
 * tab bar, fuera del panel, así que el recorrido de Tab mira los dos nodos.
 */
export function useAgentChatFocusTrap({
  isMobile,
  composerSlot,
  secondaryModalOpen,
  onClose,
  panelRef,
  inputRef,
}: UseAgentChatFocusTrapOptions) {
  useEffect(() => {
    const frame = requestAnimationFrame(() => inputRef.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [inputRef])

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  useEffect(() => {
    if (!isMobile) {
      return
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (secondaryModalOpen) {
        return
      }
      if (event.key === "Escape") {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== "Tab") {
        return
      }
      const containers = [panelRef.current, composerSlot].filter(
        (element): element is HTMLElement => element !== null
      )
      const focusables = containers.flatMap((container) =>
        Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      )
      if (focusables.length === 0) {
        return
      }
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [composerSlot, isMobile, onClose, panelRef, secondaryModalOpen])
}
