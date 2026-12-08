"use client"

import {
  KEEP_AWAKE_CHANNEL_NAME,
  KEEP_AWAKE_STORAGE_KEY,
  parseSessionRecord,
} from "@/src/modules/keep-awake/lib/session-storage"
import {
  INITIAL_KEEP_AWAKE_SESSION,
  type KeepAwakeSessionState,
} from "@/src/modules/keep-awake/lib/session-status"
import {
  watchVisibility,
  isWakeLockSupported,
} from "@/src/modules/keep-awake/lib/document-pip"
import {
  createWakeLockSession,
  type WakeLockSession,
} from "@/src/modules/keep-awake/lib/wake-lock/session"
import type { WakeLockHandle } from "@/src/modules/keep-awake/types/wake-lock.types"
import { useEffect, useRef, useState, type RefObject } from "react"

function createOwnerId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `tab-${Math.random().toString(36).slice(2)}`
}

function wrapSentinel(sentinel: WakeLockSentinel): WakeLockHandle {
  return {
    get released() {
      return sentinel.released
    },
    release: () => sentinel.release(),
    addEventListener: (type, listener) => {
      sentinel.addEventListener(type, listener)
    },
    removeEventListener: (type, listener) => {
      sentinel.removeEventListener(type, listener)
    },
  }
}

type UseWakeLockSessionInput = {
  sessionRef: RefObject<WakeLockSession | null>
  pipWindowRef: RefObject<Window | null>
}

export function useWakeLockSession({
  sessionRef,
  pipWindowRef,
}: UseWakeLockSessionInput) {
  const [sessionState, setSessionState] = useState<KeepAwakeSessionState>(
    INITIAL_KEEP_AWAKE_SESSION
  )
  const ownerIdRef = useRef<string | null>(null)

  if (ownerIdRef.current === null) {
    ownerIdRef.current = createOwnerId()
  }

  useEffect(() => {
    const ownerId = ownerIdRef.current ?? createOwnerId()
    ownerIdRef.current = ownerId

    const currentNav = (): Navigator => {
      const pip = pipWindowRef.current
      if (pip && !pip.closed) {
        return pip.navigator
      }
      return navigator
    }

    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel(KEEP_AWAKE_CHANNEL_NAME)
        : null

    const session = createWakeLockSession({
      ownerId,
      isSupported: () => isWakeLockSupported(currentNav()),
      requestWakeLock: async () => {
        const nav = currentNav()
        if (!isWakeLockSupported(nav)) {
          throw Object.assign(new Error("Wake Lock is not supported"), {
            name: "NotSupportedError",
          })
        }
        const sentinel = await nav.wakeLock.request("screen")
        return wrapSentinel(sentinel)
      },
      storage: window.localStorage,
      broadcast: (message) => channel?.postMessage(message),
      onChange: setSessionState,
    })
    sessionRef.current = session

    const restoreTimer = window.setTimeout(() => {
      void session.restoreIfNeeded()
    }, 0)

    const unwatch = watchVisibility(document, () => {
      if (session.getState().sessionRequested) {
        void session.stopIfCountdownElapsed().then(() => {
          if (session.getState().sessionRequested) {
            void session.tryReacquire()
          }
        })
      } else {
        void session.restoreIfNeeded()
      }
    })

    const onChannelMessage = (event: MessageEvent) => {
      void session.handleRemoteMessage(event.data)
    }
    channel?.addEventListener("message", onChannelMessage)

    const onStorage = (event: StorageEvent) => {
      if (event.key !== KEEP_AWAKE_STORAGE_KEY) {
        return
      }
      if (event.newValue === null) {
        void session.handleRemoteMessage({ type: "stop", ownerId: "remote" })
        return
      }
      const record = parseSessionRecord(event.newValue)
      if (!record) {
        return
      }
      void session.handleRemoteMessage({
        type: "claim",
        ownerId: record.ownerId || "remote",
        startTimestamp: record.startTimestamp,
      })
    }
    window.addEventListener("storage", onStorage)

    return () => {
      window.clearTimeout(restoreTimer)
      unwatch()
      channel?.removeEventListener("message", onChannelMessage)
      channel?.close()
      window.removeEventListener("storage", onStorage)
      if (pipWindowRef.current && !pipWindowRef.current.closed) {
        pipWindowRef.current.close()
      }
      pipWindowRef.current = null
      sessionRef.current = null
      void session.dispose()
    }
  }, [sessionRef, pipWindowRef])

  return { sessionState }
}
