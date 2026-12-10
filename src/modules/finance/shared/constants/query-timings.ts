/**
 * Tiempos de caché de Finanzas. Van aquí y no en cada hook para que dos
 * lecturas de la misma naturaleza no envejezcan con reglas distintas.
 */

/** El catálogo de monedas cambia con el back; una consulta al día alcanza. */
export const FINANCE_CURRENCIES_STALE_TIME_MS = 24 * 60 * 60 * 1000

/** La sugerencia de comercios se repite mientras el usuario escribe. */
export const FINANCE_MERCHANT_SUGGESTION_STALE_TIME_MS = 60_000

/** La línea de tiempo se revalida al cambiar de mes, no en cada montaje. */
export const FINANCE_TIMELINE_STALE_TIME_MS = 5 * 60 * 1000
