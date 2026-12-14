import { updateSession } from "@/src/config/supabase/proxy"
import {
  resolveRouteRedirect,
  splitRedirectTarget,
} from "@/src/shared/lib/nav/proxy-routes"
import {
  CONTENT_SECURITY_POLICY_HEADER,
  CSP_NONCE_HEADER,
  contentSecurityPolicy,
  createNonce,
  isArchitectureViewPath,
} from "@/src/config/security-headers.mjs"
import { type NextRequest, NextResponse } from "next/server"

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  // El HTML de un diagrama es autocontenido y la ruta lo entrega con su propia
  // CSP: la política de la app lo bloquearía.
  const policy = isArchitectureViewPath(pathname)
    ? null
    : contentSecurityPolicy({
        nonce: createNonce(),
        isDevelopment: process.env.NODE_ENV !== "production",
        isVercelPreview: process.env.VERCEL_ENV === "preview",
        apiUrl: process.env.NEXT_PUBLIC_API_URL,
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
        sentryDsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
      })

  if (policy) {
    // Next.js lee el nonce de estas cabeceras de la petición y lo pone en los
    // scripts que renderiza. La respuesta lleva la política que aplica el
    // navegador; el resto de cabeceras van en `next.config.mjs`.
    request.headers.set(CSP_NONCE_HEADER, createNonce())
    request.headers.set(CONTENT_SECURITY_POLICY_HEADER, policy)
  }

  const { response, claims } = await updateSession(request)
  if (policy) {
    response.headers.set(CONTENT_SECURITY_POLICY_HEADER, policy)
  }

  const targetPath = resolveRouteRedirect({
    pathname,
    search,
    hasUser: Boolean(claims),
  })
  if (!targetPath) {
    return response
  }

  // `targetPath` puede traer `?next=…`; asignarlo a `pathname` lo codifica y
  // el navegador acaba en una ruta que no existe.
  const { pathname: targetPathname, search: targetSearch } =
    splitRedirectTarget(targetPath)
  const url = request.nextUrl.clone()
  url.pathname = targetPathname
  url.search = targetSearch

  const redirect = NextResponse.redirect(url)
  if (policy) {
    redirect.headers.set(CONTENT_SECURITY_POLICY_HEADER, policy)
  }
  for (const cookie of response.cookies.getAll()) {
    redirect.cookies.set(cookie)
  }
  return redirect
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
}
