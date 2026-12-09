/** Desde qué parte del cupo el medidor avisa que queda poco. */
export const CONTEXT_NEAR_LIMIT_SHARE = 0.9

/**
 * Parte usada de un cupo, entre 0 y 1. Un cupo en cero no se usa, así que el
 * medidor queda vacío en vez de dividir por cero. Un número que no existe es
 * un error de quien llama, no un cupo vacío.
 */
export function clampShare(used: number, max: number): number {
  if (!Number.isFinite(used) || !Number.isFinite(max)) {
    throw new Error(`Cupo inválido: usado ${used}, total ${max}`)
  }
  if (max <= 0 || used <= 0) {
    return 0
  }
  return Math.min(used / max, 1)
}

/** Parte usada como texto para la pantalla: «74 %». */
export function formatSharePercent(share: number): string {
  const bounded = Math.min(Math.max(share, 0), 1)
  return `${Math.round(bounded * 100)} %`
}

export function isShareNearLimit(share: number): boolean {
  return share >= CONTEXT_NEAR_LIMIT_SHARE
}

export type ContextStatus = "normal" | "warning" | "exhausted"

/**
 * Estado por la parte usada, para un medidor que no recibe el estado de nadie.
 * Un medidor que sí lo recibe (el presupuesto de IA) lo pasa explícito.
 */
export function contextStatusForShare(share: number): ContextStatus {
  if (share >= 1) {
    return "exhausted"
  }
  if (isShareNearLimit(share)) {
    return "warning"
  }
  return "normal"
}
