"use client"

import {
  deriveKeepAwakePhase,
  getTimerDisplay,
  type KeepAwakePhase,
  type TimerDisplay,
} from "@/src/modules/keep-awake/lib/session-status"
import {
  formatElapsed,
  sessionElapsedSeconds,
  sessionRemainingSeconds,
} from "@/src/modules/keep-awake/lib/format-elapsed"
import { useWakeLockCommands } from "@/src/modules/keep-awake/hooks/use-wake-lock-commands"
import { useWakeLockPip } from "@/src/modules/keep-awake/hooks/use-wake-lock-pip"
import { useWakeLockSession } from "@/src/modules/keep-awake/hooks/use-wake-lock-session"
import { useWakeLockTick } from "@/src/modules/keep-awake/hooks/use-wake-lock-tick"
import type { WakeLockSession } from "@/src/modules/keep-awake/lib/wake-lock/session"
import {
  isDocumentPipSupported,
  isWakeLockSupported,
} from "@/src/modules/keep-awake/lib/document-pip"
import type { ActivateOptions } from "@/src/modules/keep-awake/types/wake-lock.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { useRef, useSyncExternalStore } from "react"

const emptySubscribe = () => () => {}

function getPipSupportSnapshot() {
  return isDocumentPipSupported()
}

function getWakeLockSupportSnapshot() {
  return isWakeLockSupported()
}

function getServerSupportSnapshot() {
  return false
}

export type UseWakeLockResult = {
  phase: KeepAwakePhase
  active: boolean
  lockHeld: boolean
  elapsedSeconds: number
  remainingSeconds: number
  startTimestamp: number | null
  endsAt: number | null
  timerDisplay: TimerDisplay
  pipOpen: boolean
  pipMount: HTMLElement | null
  supportsPip: boolean
  supportsWakeLock: boolean
  activate: (options?: ActivateOptions) => Promise<void>
  deactivate: () => Promise<void>
  end: () => Promise<void>
  toggle: (options?: ActivateOptions) => Promise<void>
  copyElapsed: () => Promise<void>
  openPip: () => Promise<void>
  focusPip: () => void
  closePip: () => void
  openOrFocusPip: () => Promise<void>
}

export function useWakeLock(): UseWakeLockResult {
  const sessionRef = useRef<WakeLockSession | null>(null)
  const pipWindowRef = useRef<Window | null>(null)

  const supportsPip = useSyncExternalStore(
    emptySubscribe,
    getPipSupportSnapshot,
    getServerSupportSnapshot
  )
  const supportsWakeLock = useSyncExternalStore(
    emptySubscribe,
    getWakeLockSupportSnapshot,
    getServerSupportSnapshot
  )

  const { sessionState } = useWakeLockSession({ sessionRef, pipWindowRef })
  const { pipOpen, pipMount, openPip, focusPip, closePip, openOrFocusPip } =
    useWakeLockPip({ sessionRef, pipWindowRef })
  const { activate, deactivate, end, toggle } = useWakeLockCommands({
    sessionRef,
    supportsWakeLock,
  })
  useWakeLockTick({ sessionRef, sessionState })

  const elapsedSeconds = sessionElapsedSeconds(sessionState)
  const remainingSeconds = sessionRemainingSeconds(sessionState)
  const timerDisplay = getTimerDisplay({
    endsAt: sessionState.endsAt,
    elapsedSeconds,
    remainingSeconds,
  })
  const phase = deriveKeepAwakePhase({
    supportsWakeLock,
    sessionRequested: sessionState.sessionRequested,
    lockHeld: sessionState.lockHeld,
    pending: sessionState.pending,
    userPaused: sessionState.userPaused,
  })

  const copyElapsed = async () => {
    const text = formatElapsed(elapsedSeconds)
    try {
      await navigator.clipboard.writeText(text)
      appToast.success({ text1: "Duración copiada", text2: text })
    } catch {
      appToast.error({ text1: "No se pudo copiar", text2: text })
    }
  }

  return {
    phase,
    active: sessionState.sessionRequested,
    lockHeld: sessionState.lockHeld,
    elapsedSeconds,
    remainingSeconds,
    startTimestamp: sessionState.startTimestamp,
    endsAt: sessionState.endsAt,
    timerDisplay,
    pipOpen,
    pipMount,
    supportsPip,
    supportsWakeLock,
    activate,
    deactivate,
    end,
    toggle,
    copyElapsed,
    openPip,
    focusPip,
    closePip,
    openOrFocusPip,
  }
}
