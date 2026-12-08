import { APP_ROUTES } from "@/src/shared/constants/app-routes"

const UNKNOWN_EMAIL_CODE = "user_not_found"

export type ResetLinkState = "checking" | "ready" | "expired"

/**
 * URL a la que vuelve el enlace del correo: el callback canjea el código y deja
 * la sesión, y `next` abre la pantalla de la contraseña nueva.
 */
export function passwordResetRedirectUrl(origin: string): string {
  const callback = new URL(APP_ROUTES.auth.callback, origin)
  callback.searchParams.set("next", APP_ROUTES.auth.resetPassword)
  return callback.toString()
}

/**
 * Supabase responde `user_not_found` cuando el correo no tiene cuenta. La
 * pantalla no distingue ese caso: decir que no existe revela qué correos están
 * registrados.
 */
export function isUnknownEmailCode(code?: string | null): boolean {
  return code === UNKNOWN_EMAIL_CODE
}

/**
 * Qué muestra la pantalla de la contraseña nueva: sin sesión no hay enlace que
 * valga, porque el callback ya la habría dejado.
 */
export function resolveResetLinkState({
  isLoading,
  hasError,
  hasSession,
}: {
  isLoading: boolean
  hasError: boolean
  hasSession: boolean
}): ResetLinkState {
  if (isLoading) {
    return "checking"
  }

  if (hasError || !hasSession) {
    return "expired"
  }

  return "ready"
}
