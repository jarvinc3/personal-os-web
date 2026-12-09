"use client"

import {
  AgentActivitySection,
  AgentMemoriesSection,
} from "@/src/modules/intelligence"
import { SettingsSecondaryPage } from "@/src/modules/settings/components/layout/settings-secondary-page"
import { SettingsGate } from "@/src/modules/settings/layout/settings-gate"

export function AiSettingsScreen() {
  return (
    <SettingsGate>
      <AiSettingsScreenBody />
    </SettingsGate>
  )
}

function AiSettingsScreenBody() {
  return (
    <SettingsSecondaryPage title="Agente e IA">
      <AgentMemoriesSection />
      <AgentActivitySection />
    </SettingsSecondaryPage>
  )
}
