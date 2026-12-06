/**
 * Confianza como porcentaje en la hoja de filtros; el contrato la guarda
 * entre 0 y 1.
 */
export function toConfidencePercent(value: number | null): string {
  return value === null ? "" : String(Number((value * 100).toFixed(2)))
}

/** `null` = sin filtro, `undefined` = valor inválido. */
export function parseConfidencePercent(
  value: string
): number | null | undefined {
  if (!value.trim()) {
    return null
  }
  const percent = Number(value)
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
    return undefined
  }
  return Number((percent / 100).toFixed(4))
}

/** `YYYY-MM-DD` de hoy en el reloj local, que es el día que elige la rueda. */
export function todayDay(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${now.getFullYear()}-${month}-${day}`
}
