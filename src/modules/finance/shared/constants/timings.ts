/**
 * Tiempos de Finanzas: cuánto puede quedarse un dato en caché y cuánto se
 * espera antes de consultar. Van aquí y no en cada hook para que dos lecturas
 * de la misma naturaleza no envejezcan ni esperen con reglas distintas.
 */

/** El catálogo de monedas cambia con el back; una consulta al día alcanza. */
export const FINANCE_CURRENCIES_STALE_TIME_MS = 24 * 60 * 60 * 1000

/** La sugerencia de comercios se repite mientras el usuario escribe. */
export const FINANCE_MERCHANT_SUGGESTION_STALE_TIME_MS = 60_000

/** La línea de tiempo tolera datos de hasta cinco minutos. */
export const FINANCE_TIMELINE_STALE_TIME_MS = 5 * 60 * 1000

/**
 * Espera entre la última tecla y la consulta de búsqueda. La comparten la
 * lista de movimientos, la de un instrumento y la sugerencia de comercios.
 */
export const FINANCE_SEARCH_DEBOUNCE_MS = 300
