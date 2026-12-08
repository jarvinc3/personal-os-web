export type KeepAwakePhase =
  | "unsupported"
  | "idle"
  | "activating"
  | "active"
  | "pausing"
  | "paused"
  | "ending"
  | "interrupted"

export type KeepAwakePending =
  "activate" | "pause" | "resume" | "deactivate" | null

export type KeepAwakeSessionState = {
  sessionRequested: boolean
  lockHeld: boolean
  pending: KeepAwakePending
  startTimestamp: number | null
  endsAt: number | null
  userPaused: boolean
  pauseStartedAt: number | null
  accumulatedPauseMs: number
}

export type KeepAwakeSessionAction =
  | { type: "activate_started" }
  | {
      type: "activate_succeeded"
      startTimestamp: number
      endsAt: number | null
    }
  | { type: "activate_failed" }
  | { type: "pause_started" }
  | { type: "pause_succeeded"; pauseStartedAt: number }
  | { type: "resume_started" }
  | {
      type: "resume_succeeded"
      accumulatedPauseMs: number
      endsAt: number | null
    }
  | { type: "resume_failed" }
  | { type: "deactivate_started" }
  | { type: "deactivate_succeeded" }
  | { type: "lock_released" }
  | { type: "reacquire_succeeded" }
  | {
      type: "restore_succeeded"
      startTimestamp: number
      endsAt: number | null
      lockHeld?: boolean
      userPaused?: boolean
      pauseStartedAt?: number | null
      accumulatedPauseMs?: number
    }
  | { type: "remote_stopped" }

export const INITIAL_KEEP_AWAKE_SESSION: KeepAwakeSessionState = {
  sessionRequested: false,
  lockHeld: false,
  pending: null,
  startTimestamp: null,
  endsAt: null,
  userPaused: false,
  pauseStartedAt: null,
  accumulatedPauseMs: 0,
}

export function deriveKeepAwakePhase(input: {
  supportsWakeLock: boolean
  sessionRequested: boolean
  lockHeld: boolean
  pending: KeepAwakePending
  userPaused: boolean
}): KeepAwakePhase {
  if (!input.supportsWakeLock) {
    return "unsupported"
  }
  if (input.pending === "activate" || input.pending === "resume") {
    return "activating"
  }
  if (input.pending === "pause") {
    return "pausing"
  }
  if (input.pending === "deactivate") {
    return "ending"
  }
  if (input.userPaused && input.sessionRequested) {
    return "paused"
  }
  if (input.sessionRequested && input.lockHeld) {
    return "active"
  }
  if (input.sessionRequested && !input.lockHeld) {
    return "interrupted"
  }
  return "idle"
}

/**
 * Fases con una sesión viva: la pantalla está retenida o se está reintentando.
 * Deciden si la barra de acciones ofrece terminar el bloqueo vivo.
 */
export function isLivePhase(phase: KeepAwakePhase): boolean {
  return phase === "active" || phase === "interrupted" || phase === "pausing"
}

/**
 * Fases con una sesión en curso, aunque esté en pausa o cerrándose: mientras
 * dure no se cambia la duración del temporizador.
 */
export function isSessionPhase(phase: KeepAwakePhase): boolean {
  return isLivePhase(phase) || phase === "paused" || phase === "ending"
}

export function reduceKeepAwakeSession(
  state: KeepAwakeSessionState,
  action: KeepAwakeSessionAction
): KeepAwakeSessionState {
  switch (action.type) {
    case "activate_started":
      return { ...state, pending: "activate" }
    case "activate_succeeded":
      return {
        sessionRequested: true,
        lockHeld: true,
        pending: null,
        startTimestamp: action.startTimestamp,
        endsAt: action.endsAt,
        userPaused: false,
        pauseStartedAt: null,
        accumulatedPauseMs: 0,
      }
    case "restore_succeeded":
      return {
        sessionRequested: true,
        lockHeld: action.lockHeld ?? true,
        pending: null,
        startTimestamp: action.startTimestamp,
        endsAt: action.endsAt,
        userPaused: action.userPaused ?? false,
        pauseStartedAt: action.pauseStartedAt ?? null,
        accumulatedPauseMs: action.accumulatedPauseMs ?? 0,
      }
    case "activate_failed":
      return { ...INITIAL_KEEP_AWAKE_SESSION }
    case "pause_started":
      if (!state.sessionRequested) {
        return state
      }
      return { ...state, pending: "pause" }
    case "pause_succeeded":
      if (!state.sessionRequested) {
        return state
      }
      return {
        ...state,
        lockHeld: false,
        pending: null,
        userPaused: true,
        pauseStartedAt: action.pauseStartedAt,
      }
    case "resume_started":
      if (!state.sessionRequested || !state.userPaused) {
        return state
      }
      return { ...state, pending: "resume" }
    case "resume_succeeded":
      if (!state.sessionRequested) {
        return state
      }
      return {
        ...state,
        lockHeld: true,
        pending: null,
        userPaused: false,
        pauseStartedAt: null,
        accumulatedPauseMs: action.accumulatedPauseMs,
        endsAt: action.endsAt,
      }
    case "resume_failed":
      if (!state.sessionRequested) {
        return state
      }
      return { ...state, pending: null, lockHeld: false, userPaused: true }
    case "deactivate_started":
      return { ...state, pending: "deactivate" }
    case "deactivate_succeeded":
    case "remote_stopped":
      return { ...INITIAL_KEEP_AWAKE_SESSION }
    case "lock_released":
      if (!state.sessionRequested) {
        return state
      }
      return {
        ...state,
        lockHeld: false,
        pending: state.pending === "pause" ? state.pending : null,
      }
    case "reacquire_succeeded":
      if (!state.sessionRequested || state.userPaused) {
        return state
      }
      return { ...state, lockHeld: true, pending: null }
    default:
      return state
  }
}

export type TimerDisplay = {
  label: string
  seconds: number
  mode: "open" | "countdown"
}

export function getTimerDisplay(input: {
  endsAt: number | null
  elapsedSeconds: number
  remainingSeconds: number
}): TimerDisplay {
  if (input.endsAt != null) {
    return {
      label: "Quedan",
      seconds: input.remainingSeconds,
      mode: "countdown",
    }
  }
  return {
    label: "Tiempo",
    seconds: input.elapsedSeconds,
    mode: "open",
  }
}
