"use client"

import {
  durationMsFromMinutes,
  KEEP_AWAKE_PREFS_KEY,
  parsePrefs,
} from "@/src/modules/keep-awake/lib/prefs"
import { classifyWakeLockError } from "@/src/modules/keep-awake/lib/wake-lock-error"
import {
  wakeLockFailureMessage,
  type WakeLockFailureKind,
} from "@/src/modules/keep-awake/lib/wake-lock-error"
import type { WakeLockSession } from "@/src/modules/keep-awake/lib/wake-lock/session"
import type { ActivateOptions } from "@/src/modules/keep-awake/types/wake-lock.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import type { RefObject } from "react"

function durationFromPrefs(): ActivateOptions | undefined {
  if (typeof window === "undefined") {
    return undefined
  }
  const prefs = parsePrefs(window.localStorage.getItem(KEEP_AWAKE_PREFS_KEY))
  if (prefs.timerMode !== "countdown") {
    return undefined
  }
  return { durationMs: durationMsFromMinutes(prefs.durationMinutes) }
}

function toastWakeLockFailure(
  error: unknown,
  fallback?: WakeLockFailureKind | null
) {
  const kind = fallback ?? classifyWakeLockError(error)
  const copy = wakeLockFailureMessage(kind ?? "unknown")
  appToast.error({ text1: copy.title, text2: copy.description })
}

type UseWakeLockCommandsInput = {
  sessionRef: RefObject<WakeLockSession | null>
  supportsWakeLock: boolean
}

export function useWakeLockCommands({
  sessionRef,
  supportsWakeLock,
}: UseWakeLockCommandsInput) {
  const activate = async (options?: ActivateOptions) => {
    const session = sessionRef.current
    if (!session) {
      return
    }
    if (!supportsWakeLock) {
      toastWakeLockFailure(null, "unsupported")
      return
    }
    try {
      await session.activate(options ?? durationFromPrefs())
    } catch (error) {
      toastWakeLockFailure(error, session.getLastFailure())
    }
  }

  const end = async () => {
    await sessionRef.current?.end()
  }

  const deactivate = async () => {
    await end()
  }

  const toggle = async (options?: ActivateOptions) => {
    const session = sessionRef.current
    if (!session) {
      return
    }
    if (!supportsWakeLock && !session.getState().sessionRequested) {
      toastWakeLockFailure(null, "unsupported")
      return
    }
    try {
      await session.toggle(options ?? durationFromPrefs())
    } catch (error) {
      toastWakeLockFailure(error, session.getLastFailure())
    }
  }

  return { activate, deactivate, end, toggle }
}
