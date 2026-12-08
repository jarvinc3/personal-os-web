import { sessionElapsedSeconds } from "@/src/modules/keep-awake/lib/format-elapsed"
import {
  appendHistoryEntry,
  type SessionEndReason,
} from "@/src/modules/keep-awake/lib/session-history"
import {
  writeSessionRecord,
  type KeepAwakeChannelMessage,
  type KeepAwakeSessionRecord,
  type SessionStorageLike,
} from "@/src/modules/keep-awake/lib/session-storage"
import type { KeepAwakeSessionState } from "@/src/modules/keep-awake/lib/session-status"

export type WakeLockPersistence = {
  storage: SessionStorageLike
  ownerId: string
  broadcast?: (message: KeepAwakeChannelMessage) => void
}

export function persistClaim(
  persistence: WakeLockPersistence,
  record: Omit<KeepAwakeSessionRecord, "ownerId">
) {
  writeSessionRecord(persistence.storage, {
    ...record,
    ownerId: persistence.ownerId,
  })
  persistence.broadcast?.({
    type: "claim",
    ownerId: persistence.ownerId,
    startTimestamp: record.startTimestamp,
  })
}

export function persistCurrentClaim(
  persistence: WakeLockPersistence,
  state: KeepAwakeSessionState
) {
  if (state.startTimestamp == null) {
    return
  }
  persistClaim(persistence, {
    startTimestamp: state.startTimestamp,
    endsAt: state.endsAt,
    userPaused: state.userPaused,
    pauseStartedAt: state.pauseStartedAt,
    accumulatedPauseMs: state.accumulatedPauseMs,
  })
}

export function appendSessionHistory({
  persistence,
  state,
  reason,
  endedAt,
}: {
  persistence: WakeLockPersistence
  state: KeepAwakeSessionState
  reason: SessionEndReason
  endedAt: number
}) {
  if (state.startTimestamp == null) {
    return
  }
  appendHistoryEntry(persistence.storage, {
    startedAt: state.startTimestamp,
    endedAt,
    durationSeconds: sessionElapsedSeconds(state, endedAt),
    endReason: reason,
  })
}
