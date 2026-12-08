import type { ActivateOptions } from "@/src/modules/keep-awake/types/wake-lock.types"
import type { WakeLockRuntime } from "@/src/modules/keep-awake/lib/wake-lock/context"

export type SessionLifecycle = {
  activate: (options?: ActivateOptions) => Promise<void>
  pause: () => Promise<void>
  resume: () => Promise<void>
}

export function createSessionLifecycle(
  runtime: WakeLockRuntime
): SessionLifecycle {
  const { sentinel } = runtime

  async function activate(activateOptions?: ActivateOptions) {
    if (runtime.isDisposed()) {
      return
    }
    if (!runtime.isSupported()) {
      runtime.setFailure("unsupported")
      return
    }
    if (runtime.getState().userPaused) {
      await resume()
      return
    }
    if (runtime.getState().sessionRequested) {
      if (!runtime.getState().lockHeld) {
        await runtime.reacquire()
      }
      return
    }
    if (runtime.getState().pending) {
      return
    }

    runtime.dispatch({ type: "activate_started" })
    try {
      await sentinel.request()
      const startTimestamp = runtime.now()
      const durationMs = activateOptions?.durationMs
      const endsAt =
        typeof durationMs === "number" && durationMs > 0
          ? startTimestamp + durationMs
          : null
      runtime.persistClaim({
        startTimestamp,
        endsAt,
        userPaused: false,
        pauseStartedAt: null,
        accumulatedPauseMs: 0,
      })
      runtime.setFailure(null)
      runtime.dispatch({ type: "activate_succeeded", startTimestamp, endsAt })
    } catch (error) {
      runtime.failWith(error)
      await sentinel.detach(true)
      runtime.dispatch({ type: "activate_failed" })
      throw error
    }
  }

  async function pause() {
    if (runtime.isDisposed()) {
      return
    }
    const current = runtime.getState()
    if (!current.sessionRequested || current.userPaused || current.pending) {
      return
    }

    runtime.dispatch({ type: "pause_started" })
    await sentinel.detach(true)
    runtime.dispatch({ type: "pause_succeeded", pauseStartedAt: runtime.now() })
    runtime.persistCurrent()
  }

  async function resume() {
    if (runtime.isDisposed()) {
      return
    }
    const current = runtime.getState()
    if (!current.sessionRequested || !current.userPaused || current.pending) {
      return
    }
    if (!runtime.isSupported()) {
      runtime.setFailure("unsupported")
      return
    }

    runtime.dispatch({ type: "resume_started" })
    try {
      await sentinel.request()
      const paused = runtime.getState()
      const pauseMs =
        paused.pauseStartedAt != null
          ? Math.max(0, runtime.now() - paused.pauseStartedAt)
          : 0
      const accumulatedPauseMs = paused.accumulatedPauseMs + pauseMs
      const endsAt = paused.endsAt != null ? paused.endsAt + pauseMs : null
      runtime.setFailure(null)
      runtime.dispatch({ type: "resume_succeeded", accumulatedPauseMs, endsAt })
      runtime.persistCurrent()
    } catch (error) {
      runtime.failWith(error)
      await sentinel.detach(true)
      runtime.dispatch({ type: "resume_failed" })
      throw error
    }
  }

  return { activate, pause, resume }
}
