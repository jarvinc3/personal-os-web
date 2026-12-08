"use client"

import {
  getPipMountNode,
  isDocumentPipSupported,
  openDocumentPip,
  watchVisibility,
} from "@/src/modules/keep-awake/lib/document-pip"
import type { WakeLockSession } from "@/src/modules/keep-awake/lib/wake-lock/session"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { useState, type RefObject } from "react"

type UseWakeLockPipInput = {
  sessionRef: RefObject<WakeLockSession | null>
  pipWindowRef: RefObject<Window | null>
}

export function useWakeLockPip({
  sessionRef,
  pipWindowRef,
}: UseWakeLockPipInput) {
  const [pipOpen, setPipOpen] = useState(false)
  const [pipMount, setPipMount] = useState<HTMLElement | null>(null)

  const openPip = async () => {
    if (!isDocumentPipSupported()) {
      appToast.warning({
        text1: "Miniplayer no disponible",
        text2:
          "Document Picture-in-Picture no está disponible en este navegador. El bloqueo sigue funcionando en esta pestaña.",
      })
      return
    }

    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      pipWindowRef.current.focus()
      return
    }

    try {
      const pipWindow = await openDocumentPip()
      pipWindowRef.current = pipWindow
      setPipMount(getPipMountNode(pipWindow))
      setPipOpen(true)

      const session = sessionRef.current
      if (
        session?.getState().sessionRequested &&
        !session.getState().userPaused
      ) {
        await session.releaseHeldLock()
        await session.tryReacquire()
      }

      const unwatch = watchVisibility(pipWindow.document, () => {
        if (sessionRef.current?.getState().sessionRequested) {
          void sessionRef.current.tryReacquire()
        } else {
          void sessionRef.current?.restoreIfNeeded()
        }
      })

      pipWindow.addEventListener("pagehide", () => {
        unwatch()
        pipWindowRef.current = null
        setPipMount(null)
        setPipOpen(false)

        const current = sessionRef.current
        if (
          current?.getState().sessionRequested &&
          !current.getState().userPaused
        ) {
          void current.releaseHeldLock().then(() => current.tryReacquire())
        }
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : "No se pudo abrir"
      appToast.error({ text1: "Miniplayer", text2: message })
    }
  }

  const focusPip = () => {
    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      pipWindowRef.current.focus()
    }
  }

  const closePip = () => {
    pipWindowRef.current?.close()
  }

  const openOrFocusPip = async () => {
    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      focusPip()
      return
    }
    await openPip()
  }

  return { pipOpen, pipMount, openPip, focusPip, closePip, openOrFocusPip }
}
