"use client"

import { RoleChangeDialog } from "@/src/modules/intelligence/components/roles/role-change-dialog"
import { RolesList } from "@/src/modules/intelligence/components/roles/roles-list"
import { useAdminRoles } from "@/src/modules/intelligence/hooks/use-admin-roles"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { ShieldCheck } from "lucide-react"

export function AdminRolesScreen() {
  const roles = useAdminRoles()
  usePageHeader({ title: "Roles de Inteligencia" })

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4 pb-10 md:px-6">
      <SummarySection
        title="Acceso y contribución"
        subtitle="Cada cambio explica qué gana o pierde la cuenta antes de aplicarse."
        icon={ShieldCheck}
      >
        <RolesList roles={roles} />
        <p className="px-2 text-xs leading-relaxed text-muted-foreground">
          Colaborador no agrega permisos sobre Usuario: el aporte al
          conocimiento global lo decide el consentimiento de cada cuenta en
          Privacidad y datos.
        </p>
      </SummarySection>

      <RoleChangeDialog roles={roles} />
    </main>
  )
}
