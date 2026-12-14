import { createSupabaseServerClient } from "@/src/config/supabase/server"
import { fetchIntelligenceRole } from "@/src/modules/architecture/lib/architecture-api"

/** Quién pide la galería, leído de la sesión y del API, no del JWT. */
export type ArchitectureViewer = {
  hasSession: boolean
  role: string | null
}

export async function readArchitectureViewer(): Promise<ArchitectureViewer> {
  const supabase = await createSupabaseServerClient()
  const { data } = await supabase.auth.getSession()
  const accessToken = data.session?.access_token

  if (!accessToken) {
    return { hasSession: false, role: null }
  }

  const role = await fetchIntelligenceRole({ accessToken })
  return { hasSession: true, role }
}
