const EXCLUDED_PREFIXES = ["/settings", "/intelligence/admin"] as const

/** Formularios de alta y edición y el paso a paso de aprobar una propuesta. */
const EXCLUDED_FINANCE_FORM_PATTERNS: readonly RegExp[] = [
  /^\/finance\/cards\/new$/,
  /^\/finance\/cards\/[^/]+\/edit$/,
  /^\/finance\/institutions\/new$/,
  /^\/finance\/institutions\/[^/]+\/edit$/,
  /^\/finance\/loans\/new$/,
  /^\/finance\/loans\/[^/]+\/edit$/,
  /^\/finance\/transactions\/new$/,
  /^\/finance\/transactions\/[^/]+\/edit$/,
  /^\/finance\/transfers\/new$/,
  /^\/finance\/transfers\/[^/]+\/edit$/,
  /^\/finance\/products\/email-proposals\/[^/]+\/approve$/,
]

function normalizePath(pathname: string): string {
  const withoutQuery = pathname.split(/[?#]/)[0] ?? ""
  if (withoutQuery.length > 1 && withoutQuery.endsWith("/")) {
    return withoutQuery.slice(0, -1)
  }
  return withoutQuery || "/"
}

function isUnderPrefix(path: string, prefix: string): boolean {
  return path === prefix || path.startsWith(`${prefix}/`)
}

/**
 * La fila exterior se muestra en todas las vistas principales, en móvil y en
 * escritorio. Se excluyen las pantallas de captura y configuración: formularios
 * de alta y edición, el paso a paso de aprobar una propuesta, Ajustes y la
 * administración de Inteligencia (#770).
 */
export function shouldShowViewSuggestions(pathname: string): boolean {
  const path = normalizePath(pathname)
  if (EXCLUDED_PREFIXES.some((prefix) => isUnderPrefix(path, prefix))) {
    return false
  }
  return !EXCLUDED_FINANCE_FORM_PATTERNS.some((pattern) => pattern.test(path))
}
