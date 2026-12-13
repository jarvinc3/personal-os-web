import { APP_ROUTES } from "@/src/shared/constants/app-routes"

/**
 * Segmento de prueba con el que se evalúa un constructor de `APP_ROUTES`: la
 * ruta que sale de ahí marca dónde va un identificador y ese hueco se vuelve
 * comodín.
 */
const ROUTE_PROBE = "ruta-probe"

const REGEXP_SPECIAL_CHARACTERS = /[.*+?^${}()|[\]\\]/g

function escapeSegment(segment: string): string {
  return segment.replace(REGEXP_SPECIAL_CHARACTERS, "\\$&")
}

/** Cada constructor recibe un segmento por parámetro; se le pasa el de prueba. */
function buildRoute(value: (...segments: string[]) => string): string {
  return value(...Array.from({ length: value.length }, () => ROUTE_PROBE))
}

function collectRoutes(value: unknown, routes: string[]): void {
  if (typeof value === "string") {
    routes.push(value)
    return
  }

  if (typeof value === "function") {
    // `APP_ROUTES` solo guarda constructores que juntan segmentos de una ruta.
    const builder = value as (...segments: string[]) => string
    routes.push(buildRoute(builder))
    return
  }

  if (value && typeof value === "object") {
    for (const nested of Object.values(value)) {
      collectRoutes(nested, routes)
    }
  }
}

function routePattern(route: string): RegExp {
  const path = route.split("?")[0]
  const segments = path
    .split("/")
    .map((segment) =>
      segment === ROUTE_PROBE ? "[^/]+" : escapeSegment(segment)
    )

  return new RegExp(`^${segments.join("/")}/?$`)
}

const KNOWN_ROUTE_PATTERNS = (() => {
  const routes: string[] = []
  collectRoutes(APP_ROUTES, routes)
  return routes.map(routePattern)
})()

/**
 * Si la ruta existe en la app: se compara con las rutas declaradas en
 * `APP_ROUTES`, con un comodín donde va un identificador. Sirve para no mandar
 * a alguien a una pantalla que ya no está.
 */
export function isKnownAppPath(pathname: string): boolean {
  const path = pathname.split("?")[0].split("#")[0]

  return KNOWN_ROUTE_PATTERNS.some((pattern) => pattern.test(path))
}
