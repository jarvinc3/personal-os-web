import {
  isArchitectureEnvironmentAllowed,
  resolveArchitectureAccess,
} from "@/src/modules/architecture/lib/architecture-access"
import { readArchitectureViewer } from "@/src/modules/architecture/lib/architecture-viewer"
import type { ArchitectureAccess } from "@/src/modules/architecture/types/architecture.types"

/**
 * Gate de servidor de la galería y del HTML. En producción corta antes de leer
 * la sesión: no se abre Supabase ni se llama al API.
 */
export async function requireArchitectureAccess(): Promise<ArchitectureAccess> {
  if (!isArchitectureEnvironmentAllowed(process.env.VERCEL_ENV)) {
    return "not-found"
  }

  const viewer = await readArchitectureViewer()
  return resolveArchitectureAccess({
    isProduction: false,
    hasSession: viewer.hasSession,
    role: viewer.role,
  })
}
