import {
  appendHistoryEntry,
  type SessionEndReason,
} from "@/src/modules/keep-awake/lib/session-history"
import {
  clearSessionRecord,
  readSessionRecord,
} from "@/src/modules/keep-awake/lib/session-storage"
import type { WakeLockRuntime } from "@/src/modules/keep-awake/lib/wake-lock/context"

type SessionRecoveryDeps = {
  stop: (reason?: SessionEndReason) => Promise<void>
}

export type SessionRecovery = {
  restoreIfNeeded: () => Promise<void>
  stopIfCountdownElapsed: () => Promise<void>
  releaseHeldLock: () => Promise<void>
}

export function createSessionRecovery(
  runtime: WakeLockRuntime,
  deps: SessionRecoveryDeps
): SessionRecovery {
  const { sentinel } = runtime

  function clearExpiredRecord(record: {
    startTimestamp: number
    endsAt: number
  }) {
    appendHistoryEntry(runtime.storage, {
      startedAt: record.startTimestamp,
      endedAt: record.endsAt,
      endReason: "countdown_finished",
    })
    clearSessionRecord(runtime.storage)
  }

  async function restoreIfNeeded() {
    const current = runtime.getState()
    if (runtime.isDisposed() || current.sessionRequested || current.pending) {
      return
    }
    if (!runtime.isSupported()) {
      return
    }

    const record = readSessionRecord(runtime.storage, runtime.now())
    if (!record) {
      return
    }

    if (
      record.endsAt != null &&
      record.endsAt <= runtime.now() &&
      !record.userPaused
    ) {
      clearExpiredRecord({
        startTimestamp: record.startTimestamp,
        endsAt: record.endsAt,
      })
      return
    }

    if (record.userPaused) {
      runtime.dispatch({
        type: "restore_succeeded",
        startTimestamp: record.startTimestamp,
        endsAt: record.endsAt,
        lockHeld: false,
        userPaused: true,
        pauseStartedAt: record.pauseStartedAt,
        accumulatedPauseMs: record.accumulatedPauseMs,
      })
      runtime.persistCurrent()
      return
    }

    try {
      await sentinel.request()
      runtime.persistClaim({
        startTimestamp: record.startTimestamp,
        endsAt: record.endsAt,
        userPaused: false,
        pauseStartedAt: record.pauseStartedAt,
        accumulatedPauseMs: record.accumulatedPauseMs,
      })
      runtime.setFailure(null)
      runtime.dispatch({
        type: "restore_succeeded",
        startTimestamp: record.startTimestamp,
        endsAt: record.endsAt,
        lockHeld: true,
        userPaused: false,
        pauseStartedAt: record.pauseStartedAt,
        accumulatedPauseMs: record.accumulatedPauseMs,
      })
    } catch (error) {
      runtime.failWith(error)
      await sentinel.detach(true)
    }
  }

  async function stopIfCountdownElapsed() {
    const current = runtime.getState()
    if (!current.sessionRequested || current.userPaused) {
      return
    }
    if (current.endsAt == null || current.endsAt > runtime.now()) {
      return
    }
    await deps.stop("countdown_finished")
  }

  async function releaseHeldLock() {
    if (runtime.isDisposed()) {
      return
    }
    await sentinel.detach(true)
    if (runtime.getState().sessionRequested) {
      runtime.dispatch({ type: "lock_released" })
    }
  }

  return { restoreIfNeeded, stopIfCountdownElapsed, releaseHeldLock }
}
