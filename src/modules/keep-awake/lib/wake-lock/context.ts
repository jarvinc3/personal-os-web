import type { WakeLockHandle } from "@/src/modules/keep-awake/types/wake-lock.types"
import {
  INITIAL_KEEP_AWAKE_SESSION,
  reduceKeepAwakeSession,
  type KeepAwakeSessionAction,
  type KeepAwakeSessionState,
} from "@/src/modules/keep-awake/lib/session-status"
import type { SessionEndReason } from "@/src/modules/keep-awake/lib/session-history"
import type {
  KeepAwakeChannelMessage,
  KeepAwakeSessionRecord,
  SessionStorageLike,
} from "@/src/modules/keep-awake/lib/session-storage"
import { clearSessionRecord } from "@/src/modules/keep-awake/lib/session-storage"
import {
  classifyWakeLockError,
  type WakeLockFailureKind,
} from "@/src/modules/keep-awake/lib/wake-lock-error"
import {
  appendSessionHistory,
  persistClaim as writeClaim,
  persistCurrentClaim,
  type WakeLockPersistence,
} from "./persistence.ts"
import { createWakeLockSentinel, type WakeLockSentinel } from "./sentinel.ts"

export type WakeLockSessionOptions = {
  ownerId: string
  now?: () => number
  isSupported: () => boolean
  requestWakeLock: () => Promise<WakeLockHandle>
  storage: SessionStorageLike
  broadcast?: (message: KeepAwakeChannelMessage) => void
  onChange?: (state: KeepAwakeSessionState) => void
}

export type WakeLockRuntime = {
  now: () => number
  isSupported: () => boolean
  ownerId: string
  storage: SessionStorageLike
  getState: () => KeepAwakeSessionState
  dispatch: (action: KeepAwakeSessionAction) => void
  getLastFailure: () => WakeLockFailureKind | null
  setFailure: (kind: WakeLockFailureKind | null) => void
  failWith: (error: unknown) => void
  sentinel: WakeLockSentinel
  persistClaim: (record: Omit<KeepAwakeSessionRecord, "ownerId">) => void
  persistCurrent: () => void
  recordHistory: (reason: SessionEndReason) => void
  clearSession: () => void
  isDisposed: () => boolean
  markDisposed: () => void
  enqueue: (task: () => Promise<void>) => Promise<void>
  reacquire: () => Promise<void>
}

export function createWakeLockRuntime(
  options: WakeLockSessionOptions
): WakeLockRuntime {
  const now = options.now ?? Date.now
  const persistence: WakeLockPersistence = {
    storage: options.storage,
    ownerId: options.ownerId,
    broadcast: options.broadcast,
  }
  let state: KeepAwakeSessionState = { ...INITIAL_KEEP_AWAKE_SESSION }
  let lastFailure: WakeLockFailureKind | null = null
  let disposed = false
  let inFlight: Promise<void> | null = null

  function dispatch(action: KeepAwakeSessionAction) {
    state = reduceKeepAwakeSession(state, action)
    options.onChange?.(state)
  }

  const sentinel = createWakeLockSentinel({
    requestWakeLock: options.requestWakeLock,
    onReleased: () => {
      if (state.sessionRequested) {
        dispatch({ type: "lock_released" })
      }
    },
  })

  async function enqueue(task: () => Promise<void>) {
    const run = (inFlight ?? Promise.resolve()).then(task, task)
    inFlight = run.then(
      () => undefined,
      () => undefined
    )
    await run
  }

  async function reacquire() {
    const current = state
    if (
      disposed ||
      !current.sessionRequested ||
      current.lockHeld ||
      current.pending ||
      current.userPaused
    ) {
      return
    }
    if (!options.isSupported()) {
      return
    }

    try {
      await sentinel.request()
      lastFailure = null
      dispatch({ type: "reacquire_succeeded" })
    } catch (error) {
      lastFailure = classifyWakeLockError(error)
    }
  }

  return {
    now,
    isSupported: options.isSupported,
    ownerId: options.ownerId,
    storage: options.storage,
    getState: () => state,
    dispatch,
    getLastFailure: () => lastFailure,
    setFailure: (kind) => {
      lastFailure = kind
    },
    failWith: (error) => {
      lastFailure = classifyWakeLockError(error)
    },
    sentinel,
    persistClaim: (record) => writeClaim(persistence, record),
    persistCurrent: () => persistCurrentClaim(persistence, state),
    recordHistory: (reason) =>
      appendSessionHistory({
        persistence,
        state,
        reason,
        endedAt: now(),
      }),
    clearSession: () => {
      clearSessionRecord(persistence.storage)
      persistence.broadcast?.({ type: "stop", ownerId: persistence.ownerId })
    },
    isDisposed: () => disposed,
    markDisposed: () => {
      disposed = true
    },
    enqueue,
    reacquire,
  }
}
