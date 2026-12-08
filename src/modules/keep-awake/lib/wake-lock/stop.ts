import type { SessionEndReason } from "@/src/modules/keep-awake/lib/session-history"
import type { WakeLockRuntime } from "@/src/modules/keep-awake/lib/wake-lock/context"

export type SessionStop = {
  deactivate: (reason?: SessionEndReason) => Promise<void>
  dispose: () => Promise<void>
}

export function createSessionStop(runtime: WakeLockRuntime): SessionStop {
  const { sentinel } = runtime

  async function deactivate(reason: SessionEndReason = "ended") {
    if (
      runtime.isDisposed() &&
      !runtime.getState().sessionRequested &&
      !sentinel.isHeld()
    ) {
      return
    }
    if (runtime.getState().pending === "deactivate") {
      return
    }

    runtime.dispatch({ type: "deactivate_started" })
    runtime.recordHistory(reason)
    await sentinel.detach(true)
    runtime.clearSession()
    runtime.setFailure(null)
    runtime.dispatch({ type: "deactivate_succeeded" })
  }

  async function dispose() {
    runtime.markDisposed()
    await sentinel.detach(true)
    runtime.dispatch({ type: "deactivate_succeeded" })
  }

  return { deactivate, dispose }
}
