"use client"

import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { getModule } from "@/src/shared/constants/module-registry"
import { ProjectsModuleSettingsForm } from "@/src/modules/projects/components/projects-module-settings-form"
import { SettingsSecondaryPage } from "@/src/modules/settings/components/layout/settings-secondary-page"
import { SettingsGate } from "@/src/modules/settings/layout/settings-gate"
import { useRouter } from "next/navigation"
import { useCallback } from "react"

export function ProjectsModuleSettingsScreen() {
  return (
    <SettingsGate>
      <ProjectsModuleSettingsScreenBody />
    </SettingsGate>
  )
}

function ProjectsModuleSettingsScreenBody() {
  const router = useRouter()
  const handleDone = useCallback(() => {
    router.push(APP_ROUTES.app.settings)
  }, [router])

  return (
    <SettingsSecondaryPage title={getModule("projects").label}>
      <ProjectsModuleSettingsForm onDone={handleDone} />
    </SettingsSecondaryPage>
  )
}
