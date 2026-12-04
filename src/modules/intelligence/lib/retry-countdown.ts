/** Countdown label of a scheduled retry. */
export function formatRetryCountdown(retryAt: number, now: number | null) {
  if (now === null) {
    return "calculando la espera"
  }
  const remainingSeconds = Math.max(0, Math.ceil((retryAt - now) / 1_000))
  if (remainingSeconds === 0) {
    return "Reintento en curso"
  }
  const minutes = Math.floor(remainingSeconds / 60)
  const seconds = remainingSeconds % 60
  return `Reintento en ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}
