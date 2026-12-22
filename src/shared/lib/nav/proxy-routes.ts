import { APP_ROUTES } from "@/src/shared/constants/app-routes"

const PROTECTED_APP_PATH_PREFIXES: readonly string[] = [
  APP_ROUTES.app.settings,
  APP_ROUTES.app.notifications,
  APP_ROUTES.app.keepAwake,
  APP_ROUTES.app.agenda,
  APP_ROUTES.app.projects,
  APP_ROUTES.app.health,
  APP_ROUTES.app.intelligence,
  APP_ROUTES.app.finance,
  APP_ROUTES.app.help,
]

/** Rutas `(app)` que exigen sesión antes de montar el layout. */
export function isProtectedAppPath(pathname: string): boolean {
  return (
    pathname === APP_ROUTES.app.home ||
    PROTECTED_APP_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  )
}

/** Login que recuerda la vista pedida: la guarda no se la puede quedar. */
function loginHrefFor(pathname: string, search: string): string {
  const next = `${pathname}${search}`
  return `${APP_ROUTES.auth.login}?next=${encodeURIComponent(next)}`
}

/**
 * URL final de una redirección del proxy. Reemplaza la ruta y la query de la
 * petición para que el `next` codificado no quede atrapado en el pathname.
 */
export function resolveRedirectUrl({
  requestUrl,
  targetPath,
}: {
  requestUrl: Pick<URL, "origin" | "href">
  targetPath: string
}): URL {
  const target = new URL(targetPath, requestUrl.origin)
  const redirectUrl = new URL(requestUrl.href)
  redirectUrl.pathname = target.pathname
  redirectUrl.search = target.search
  redirectUrl.hash = target.hash
  return redirectUrl
}

/**
 * Ruta a la que `proxy.ts` debe mandar una petición, o `null` si sigue su
 * curso. Sin sesión, `/` va a `/login`; con sesión, `/` y `/login` van a
 * `/home`; una ruta protegida sin sesión va a `/login` con `next`.
 */
export function resolveRouteRedirect({
  pathname,
  search = "",
  hasUser,
}: {
  pathname: string
  search?: string
  hasUser: boolean
}): string | null {
  if (pathname === APP_ROUTES.root) {
    return hasUser ? APP_ROUTES.app.home : APP_ROUTES.auth.login
  }

  if (pathname === APP_ROUTES.auth.login && hasUser) {
    return APP_ROUTES.app.home
  }

  if (isProtectedAppPath(pathname) && !hasUser) {
    return loginHrefFor(pathname, search)
  }

  return null
}
