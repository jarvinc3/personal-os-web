/**
 * Tiempos de consulta de Inteligencia. Van aquí y no en cada hook para que dos
 * lecturas de la misma naturaleza no envejezcan con reglas distintas.
 */

/** La vista viva se revalida seguido mientras el usuario la mira. */
export const INTELLIGENCE_DASHBOARD_STALE_TIME_MS = 15_000

/** Datos que cambian con el back y no con cada clic. */
export const INTELLIGENCE_STALE_TIME_MS = 60_000
