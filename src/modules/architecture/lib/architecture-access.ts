import {
  ARCHITECTURE_ADMIN_ROLE,
  ARCHITECTURE_BLOCKED_VERCEL_ENV,
} from "@/src/modules/architecture/constants/architecture"
import type { ArchitectureAccess } from "@/src/modules/architecture/types/architecture.types"

/** La galería solo existe fuera de producción: local y preview. */
export function isArchitectureEnvironmentAllowed(
  vercelEnv: string | undefined
): boolean {
  return vercelEnv !== ARCHITECTURE_BLOCKED_VERCEL_ENV
}

/**
 * Decide si la petición puede ver la galería y el HTML. El rol sale del API con
 * el token de la sesión, nunca del JWT de Supabase.
 */
export function resolveArchitectureAccess({
  isProduction,
  hasSession,
  role,
}: {
  isProduction: boolean
  hasSession: boolean
  role: string | null | undefined
}): ArchitectureAccess {
  if (isProduction) {
    return "not-found"
  }
  if (!hasSession) {
    return "unauthenticated"
  }
  if (role !== ARCHITECTURE_ADMIN_ROLE) {
    return "not-found"
  }
  return "allowed"
}
