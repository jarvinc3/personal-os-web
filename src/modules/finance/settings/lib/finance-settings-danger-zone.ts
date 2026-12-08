export type FinanceDangerZoneState = "loading" | "error" | "empty" | "ready"

type FinanceDangerZoneInput = {
  isPending: boolean
  isError: boolean
  hasBranches: boolean
}

/** La rama de datos manda: mientras carga no hay error, y sin ramas no hay zona. */
export function resolveFinanceDangerZoneState({
  isPending,
  isError,
  hasBranches,
}: FinanceDangerZoneInput): FinanceDangerZoneState {
  if (isPending) {
    return "loading"
  }
  if (isError) {
    return "error"
  }
  return hasBranches ? "ready" : "empty"
}
