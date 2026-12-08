"use client"

import type { KeepAwakeSessionState } from "@/src/modules/keep-awake/lib/session-status"
import type { WakeLockSession } from "@/src/modules/keep-awake/lib/wake-lock/session"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { useEffect, useState, type RefObject } from "react"

type UseWakeLockTickInput = {
  sessionRef: RefObject<WakeLockSession | null>
  sessionState: KeepAwakeSessionState
}

export function useWakeLockTick({
  sessionRef,
  sessionState,
}: UseWakeLockTickInput) {
  const [, setElapsedTick] = useState(0)

  useEffect(() => {
    if (
      !sessionState.sessionRequested ||
      sessionState.startTimestamp === null
    ) {
      return
    }

    const id = window.setInterval(() => {
      setElapsedTick((tick) => tick + 1)
      const session = sessionRef.current
      if (!session) {
        return
      }
      const wasRequested = session.getState().sessionRequested
      void session.stopIfCountdownElapsed().then(() => {
        if (wasRequested && !session.getState().sessionRequested) {
          appToast.info({
            text1: "Temporizador terminado",
            text2: "La pantalla ya puede apagarse.",
          })
        }
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [
    sessionRef,
    sessionState.sessionRequested,
    sessionState.startTimestamp,
    sessionState.endsAt,
  ])
}
