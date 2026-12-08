import type { ActivateOptions } from "@/src/modules/keep-awake/types/wake-lock.types"
import type { SessionEndReason } from "@/src/modules/keep-awake/lib/session-history"
import type { KeepAwakeSessionState } from "@/src/modules/keep-awake/lib/session-status"
import type { WakeLockFailureKind } from "@/src/modules/keep-awake/lib/wake-lock-error"
import {
  createWakeLockRuntime,
  type WakeLockSessionOptions,
} from "./context.ts"
import { createSessionCoordination } from "./coordination.ts"
import { createSessionLifecycle } from "./lifecycle.ts"
import { createSessionRecovery } from "./recovery.ts"
import { createSessionStop } from "./stop.ts"

export type WakeLockSession = {
  getState: () => KeepAwakeSessionState
  getLastFailure: () => WakeLockFailureKind | null
  activate: (options?: ActivateOptions) => Promise<void>
  pause: () => Promise<void>
  resume: () => Promise<void>
  end: () => Promise<void>
  deactivate: (reason?: SessionEndReason) => Promise<void>
  toggle: (options?: ActivateOptions) => Promise<void>
  restoreIfNeeded: () => Promise<void>
  tryReacquire: () => Promise<void>
  releaseHeldLock: () => Promise<void>
  stopIfCountdownElapsed: () => Promise<void>
  handleRemoteMessage: (message: unknown) => Promise<void>
  dispose: () => Promise<void>
}

export function createWakeLockSession(
  options: WakeLockSessionOptions
): WakeLockSession {
  const runtime = createWakeLockRuntime(options)
  const lifecycle = createSessionLifecycle(runtime)
  const stop = createSessionStop(runtime)
  const recovery = createSessionRecovery(runtime, { stop: stop.deactivate })
  const coordination = createSessionCoordination(runtime)

  return {
    getState: runtime.getState,
    getLastFailure: runtime.getLastFailure,
    activate: (activateOptions) =>
      runtime.enqueue(() => lifecycle.activate(activateOptions)),
    pause: () => runtime.enqueue(lifecycle.pause),
    resume: () => runtime.enqueue(lifecycle.resume),
    end: () => runtime.enqueue(() => stop.deactivate("ended")),
    deactivate: (reason) => runtime.enqueue(() => stop.deactivate(reason)),
    toggle: (activateOptions) =>
      runtime.enqueue(async () => {
        if (runtime.getState().userPaused) {
          await lifecycle.resume()
          return
        }
        if (runtime.getState().sessionRequested) {
          await lifecycle.pause()
          return
        }
        await lifecycle.activate(activateOptions)
      }),
    restoreIfNeeded: () => runtime.enqueue(recovery.restoreIfNeeded),
    tryReacquire: () => runtime.enqueue(runtime.reacquire),
    releaseHeldLock: () => runtime.enqueue(recovery.releaseHeldLock),
    stopIfCountdownElapsed: () =>
      runtime.enqueue(recovery.stopIfCountdownElapsed),
    handleRemoteMessage: coordination.handleRemoteMessage,
    dispose: () => runtime.enqueue(stop.dispose),
  }
}
