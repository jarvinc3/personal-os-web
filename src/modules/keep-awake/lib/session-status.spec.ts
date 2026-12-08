import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  deriveKeepAwakePhase,
  isLivePhase,
  isSessionPhase,
  reduceKeepAwakeSession,
  type KeepAwakeSessionAction,
  type KeepAwakeSessionState,
} from "./session-status.ts"

const idle: KeepAwakeSessionState = {
  sessionRequested: false,
  lockHeld: false,
  pending: null,
  startTimestamp: null,
  endsAt: null,
  userPaused: false,
  pauseStartedAt: null,
  accumulatedPauseMs: 0,
}

describe("deriveKeepAwakePhase", () => {
  it("returns unsupported when the API is missing", () => {
    assert.equal(
      deriveKeepAwakePhase({
        supportsWakeLock: false,
        sessionRequested: false,
        lockHeld: false,
        pending: null,
        userPaused: false,
      }),
      "unsupported"
    )
  })

  it("returns activating, pausing and ending from pending work", () => {
    assert.equal(
      deriveKeepAwakePhase({
        supportsWakeLock: true,
        sessionRequested: false,
        lockHeld: false,
        pending: "activate",
        userPaused: false,
      }),
      "activating"
    )
    assert.equal(
      deriveKeepAwakePhase({
        supportsWakeLock: true,
        sessionRequested: true,
        lockHeld: true,
        pending: "pause",
        userPaused: false,
      }),
      "pausing"
    )
    assert.equal(
      deriveKeepAwakePhase({
        supportsWakeLock: true,
        sessionRequested: true,
        lockHeld: false,
        pending: "resume",
        userPaused: true,
      }),
      "activating"
    )
    assert.equal(
      deriveKeepAwakePhase({
        supportsWakeLock: true,
        sessionRequested: true,
        lockHeld: true,
        pending: "deactivate",
        userPaused: false,
      }),
      "ending"
    )
  })

  it("separates an active lock from an interrupted session", () => {
    assert.equal(
      deriveKeepAwakePhase({
        supportsWakeLock: true,
        sessionRequested: true,
        lockHeld: true,
        pending: null,
        userPaused: false,
      }),
      "active"
    )
    assert.equal(
      deriveKeepAwakePhase({
        supportsWakeLock: true,
        sessionRequested: true,
        lockHeld: false,
        pending: null,
        userPaused: false,
      }),
      "interrupted"
    )
  })

  it("treats a user pause as paused, not interrupted", () => {
    assert.equal(
      deriveKeepAwakePhase({
        supportsWakeLock: true,
        sessionRequested: true,
        lockHeld: false,
        pending: null,
        userPaused: true,
      }),
      "paused"
    )
  })

  it("returns idle when nothing is requested", () => {
    assert.equal(
      deriveKeepAwakePhase({
        supportsWakeLock: true,
        sessionRequested: idle.sessionRequested,
        lockHeld: idle.lockHeld,
        pending: idle.pending,
        userPaused: idle.userPaused,
      }),
      "idle"
    )
  })
})

describe("reduceKeepAwakeSession", () => {
  it("marks a successful activation as requested and held", () => {
    const activating = reduceKeepAwakeSession(idle, {
      type: "activate_started",
    })
    assert.equal(activating.pending, "activate")

    const active = reduceKeepAwakeSession(activating, {
      type: "activate_succeeded",
      startTimestamp: 1000,
      endsAt: null,
    })
    assert.deepEqual(active, {
      sessionRequested: true,
      lockHeld: true,
      pending: null,
      startTimestamp: 1000,
      endsAt: null,
      userPaused: false,
      pauseStartedAt: null,
      accumulatedPauseMs: 0,
    })
  })

  it("keeps the session requested when the system releases the lock", () => {
    const active: KeepAwakeSessionState = {
      sessionRequested: true,
      lockHeld: true,
      pending: null,
      startTimestamp: 1000,
      endsAt: 5000,
      userPaused: false,
      pauseStartedAt: null,
      accumulatedPauseMs: 0,
    }
    const interrupted = reduceKeepAwakeSession(active, {
      type: "lock_released",
    })
    assert.deepEqual(interrupted, {
      sessionRequested: true,
      lockHeld: false,
      pending: null,
      startTimestamp: 1000,
      endsAt: 5000,
      userPaused: false,
      pauseStartedAt: null,
      accumulatedPauseMs: 0,
    })

    const recovered = reduceKeepAwakeSession(interrupted, {
      type: "reacquire_succeeded",
    })
    assert.equal(recovered.lockHeld, true)
    assert.equal(recovered.sessionRequested, true)
  })

  it("clears local session state after a remote claim", () => {
    const active: KeepAwakeSessionState = {
      sessionRequested: true,
      lockHeld: true,
      pending: null,
      startTimestamp: 1000,
      endsAt: null,
      userPaused: false,
      pauseStartedAt: null,
      accumulatedPauseMs: 0,
    }
    const stopped = reduceKeepAwakeSession(active, { type: "remote_stopped" })
    assert.deepEqual(stopped, idle)
  })

  it("keeps the same session when the user pauses and resumes", () => {
    const active: KeepAwakeSessionState = {
      sessionRequested: true,
      lockHeld: true,
      pending: null,
      startTimestamp: 1000,
      endsAt: 61_000,
      userPaused: false,
      pauseStartedAt: null,
      accumulatedPauseMs: 0,
    }

    const pausing = reduceKeepAwakeSession(active, { type: "pause_started" })
    assert.equal(pausing.pending, "pause")

    const paused = reduceKeepAwakeSession(pausing, {
      type: "pause_succeeded",
      pauseStartedAt: 11_000,
    })
    assert.deepEqual(paused, {
      sessionRequested: true,
      lockHeld: false,
      pending: null,
      startTimestamp: 1000,
      endsAt: 61_000,
      userPaused: true,
      pauseStartedAt: 11_000,
      accumulatedPauseMs: 0,
    })

    const resuming = reduceKeepAwakeSession(paused, { type: "resume_started" })
    assert.equal(resuming.pending, "resume")

    const resumed = reduceKeepAwakeSession(resuming, {
      type: "resume_succeeded",
      accumulatedPauseMs: 5_000,
      endsAt: 66_000,
    })
    assert.deepEqual(resumed, {
      sessionRequested: true,
      lockHeld: true,
      pending: null,
      startTimestamp: 1000,
      endsAt: 66_000,
      userPaused: false,
      pauseStartedAt: null,
      accumulatedPauseMs: 5_000,
    })
  })

  it("stays paused if resume fails", () => {
    const paused: KeepAwakeSessionState = {
      sessionRequested: true,
      lockHeld: false,
      pending: "resume",
      startTimestamp: 1000,
      endsAt: null,
      userPaused: true,
      pauseStartedAt: 11_000,
      accumulatedPauseMs: 0,
    }
    const failed = reduceKeepAwakeSession(paused, { type: "resume_failed" })
    assert.equal(failed.pending, null)
    assert.equal(failed.userPaused, true)
    assert.equal(failed.lockHeld, false)
    assert.equal(failed.pauseStartedAt, 11_000)
  })

  it("rolls back a failed activation", () => {
    const activating = reduceKeepAwakeSession(idle, {
      type: "activate_started",
    })
    const failed = reduceKeepAwakeSession(activating, {
      type: "activate_failed",
    })
    assert.deepEqual(failed, idle)
  })
})

describe("session phase predicates", () => {
  it("counts a fresh lock, an interrupted one and a running pause as live", () => {
    assert.equal(isLivePhase("active"), true)
    assert.equal(isLivePhase("interrupted"), true)
    assert.equal(isLivePhase("pausing"), true)
  })

  it("keeps idle, paused, ending and unsupported phases out of the live set", () => {
    assert.equal(isLivePhase("idle"), false)
    assert.equal(isLivePhase("paused"), false)
    assert.equal(isLivePhase("ending"), false)
    assert.equal(isLivePhase("activating"), false)
    assert.equal(isLivePhase("unsupported"), false)
  })

  it("treats a paused or closing session as still in session", () => {
    assert.equal(isSessionPhase("active"), true)
    assert.equal(isSessionPhase("paused"), true)
    assert.equal(isSessionPhase("ending"), true)
  })

  it("leaves idle, activating and unsupported out of a session", () => {
    assert.equal(isSessionPhase("idle"), false)
    assert.equal(isSessionPhase("activating"), false)
    assert.equal(isSessionPhase("unsupported"), false)
  })
})

describe("reduceKeepAwakeSession sin sesión en curso", () => {
  it("deja el estado igual cuando la acción necesita una sesión", () => {
    const actions: KeepAwakeSessionAction[] = [
      { type: "pause_started" },
      { type: "pause_succeeded", pauseStartedAt: 1_000 },
      { type: "resume_started" },
      { type: "resume_succeeded", accumulatedPauseMs: 0, endsAt: null },
      { type: "resume_failed" },
      { type: "lock_released" },
      { type: "reacquire_succeeded" },
    ]

    for (const action of actions) {
      assert.deepEqual(reduceKeepAwakeSession(idle, action), idle)
    }
  })

  it("ignora una acción que no conoce", () => {
    const unknown = { type: "nope" } as unknown as KeepAwakeSessionAction

    assert.deepEqual(reduceKeepAwakeSession(idle, unknown), idle)
  })
})

describe("reduceKeepAwakeSession con valores que el registro no trae", () => {
  it("restaura con el bloqueo tomado y sin pausa cuando faltan campos", () => {
    const restored = reduceKeepAwakeSession(idle, {
      type: "restore_succeeded",
      startTimestamp: 1_000,
      endsAt: null,
    })

    assert.deepEqual(restored, {
      ...idle,
      sessionRequested: true,
      lockHeld: true,
      startTimestamp: 1_000,
    })
  })

  it("conserva la pausa pendiente cuando el sistema suelta el bloqueo", () => {
    const active = { ...idle, sessionRequested: true, lockHeld: true }
    const pausing = reduceKeepAwakeSession(active, { type: "pause_started" })
    const released = reduceKeepAwakeSession(pausing, { type: "lock_released" })

    assert.equal(released.pending, "pause")
    assert.equal(released.lockHeld, false)
  })
})
