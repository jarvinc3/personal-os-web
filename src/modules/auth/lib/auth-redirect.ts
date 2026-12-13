import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { isKnownAppPath } from "@/src/shared/lib/nav/app-route-match"
import { isProtectedAppPath } from "@/src/shared/lib/nav/proxy-routes"

/**
 * Una ruta propia empieza por una sola barra. Con `//` el navegador lee un
 * anfitrión, y con `\` lo mismo, porque convierte la barra invertida en barra.
 */
function isOwnPath(value: string | null): value is string {
  if (!value) {
    return false
  }
  return (
    value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")
  )
}

/**
 * Ruta propia del mismo origen, ya normalizada, o `null`. `next` llega por la
 * URL, así que solo se acepta una ruta del mismo origen: con `@otro-dominio`,
 * `//otro-dominio` o una URL absoluta no vuelve nada.
 */
export function resolveOwnPath({
  next,
  origin,
}: {
  next: string | null
  origin: string
}): string | null {
  if (!isOwnPath(next)) {
    return null
  }

  const target = new URL(next, origin)
  if (target.origin !== origin) {
    return null
  }

  // `..` puede dejar la ruta normalizada empezando por `//`.
  const path = `${target.pathname}${target.search}${target.hash}`
  return isOwnPath(path) ? path : null
}

/**
 * Ruta a la que vuelve el navegador después de canjear el código de sesión. Un
 * `next` que no es del mismo origen cae en el inicio.
 */
export function resolveCallbackRedirectTarget({
  next,
  origin,
}: {
  next: string | null
  origin: string
}): string {
  return resolveOwnPath({ next, origin }) ?? APP_ROUTES.app.home
}

/**
 * Vista a la que vuelve quien inicia sesión desde un enlace directo: una ruta
 * propia, de dentro de la app y que exista. Cualquier otra cosa cae en Inicio.
 */
export function resolveLoginNextTarget({
  next,
  origin,
}: {
  next: string | null
  origin: string
}): string {
  const target = resolveOwnPath({ next, origin })

  if (!target || !isProtectedAppPath(target) || !isKnownAppPath(target)) {
    return APP_ROUTES.app.home
  }

  return target
}

/**
 * Destino del login en el navegador. Se lee la URL al iniciar sesión en vez de
 * con `useSearchParams` para no sacar el formulario del HTML: el login se pinta
 * completo antes de hidratar (#345).
 */
export function loginNextTarget(): string {
  if (typeof window === "undefined") {
    return APP_ROUTES.app.home
  }

  return resolveLoginNextTarget({
    next: new URLSearchParams(window.location.search).get("next"),
    origin: window.location.origin,
  })
}
