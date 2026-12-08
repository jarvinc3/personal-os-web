import { parseChannelMessage } from "@/src/modules/keep-awake/lib/session-storage"
import type { KeepAwakeChannelMessage } from "@/src/modules/keep-awake/lib/session-storage"
import type { WakeLockRuntime } from "@/src/modules/keep-awake/lib/wake-lock/context"

export type SessionCoordination = {
  handleRemoteMessage: (message: unknown) => Promise<void>
}

export function createSessionCoordination(
  runtime: WakeLockRuntime
): SessionCoordination {
  const { sentinel } = runtime

  async function yieldToRemote(recordHistoryEntry: boolean) {
    if (recordHistoryEntry && runtime.getState().sessionRequested) {
      runtime.recordHistory("tab_yielded")
    }
    await sentinel.detach(true)
    runtime.setFailure(null)
    runtime.dispatch({ type: "remote_stopped" })
  }

  async function handleRemoteMessage(message: unknown) {
    const parsed =
      parseChannelMessage(message) ??
      (message && typeof message === "object" && "type" in message
        ? (message as KeepAwakeChannelMessage)
        : null)
    if (!parsed) {
      return
    }
    if (parsed.ownerId === runtime.ownerId) {
      return
    }

    if (parsed.type === "claim") {
      const sameSession =
        parsed.startTimestamp === runtime.getState().startTimestamp
      await runtime.enqueue(() => yieldToRemote(!sameSession))
      return
    }

    if (parsed.type === "stop") {
      await runtime.enqueue(() => yieldToRemote(false))
    }
  }

  return { handleRemoteMessage }
}
