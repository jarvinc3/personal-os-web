"use client"

import { useAiConsent } from "@/src/modules/intelligence"
import { SettingsRow } from "@/src/modules/settings/components/layout/settings-row"
import { SettingsSection } from "@/src/modules/settings/components/layout/settings-section"
import { SETTINGS_REGISTRY } from "@/src/modules/settings/constants/settings-metadata"
import { usePreferenceToggle } from "@/src/modules/settings/hooks/use-preference-toggle"
import { useProfile } from "@/src/modules/settings/hooks/use-profile"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Switch } from "@/src/shared/components/ui/switch"
import { BrainCircuit } from "lucide-react"

const AI_CONSENT_ACCENT = "#8b5cf6"

const PRIVACY = SETTINGS_REGISTRY.privacy
const AnalyticsIcon = PRIVACY.rows.analytics.icon
const CrashReportsIcon = PRIVACY.rows.crashReports.icon

export function PrivacyPreferencesSection() {
  const { preferences } = useProfile()
  const togglePreference = usePreferenceToggle()
  const { consentQuery, consentMutation } = useAiConsent()
  const consentDisabled =
    consentQuery.isPending || consentMutation.isPending || consentQuery.isError

  return (
    <SettingsSection
      title="Privacidad"
      footer={
        consentQuery.isError ? (
          <ErrorState
            message="No se pudo cargar el consentimiento de analítica."
            onRetry={() => void consentQuery.refetch()}
            isRetrying={consentQuery.isFetching}
          />
        ) : undefined
      }
    >
      <SettingsRow
        label="Analíticas"
        description="Ayuda a mejorar la app con datos de uso."
        icon={AnalyticsIcon}
        accent={PRIVACY.accent}
        trailing={
          <Switch
            checked={preferences.privacy.analyticsEnabled}
            onCheckedChange={(checked) => {
              togglePreference(
                { privacy: { analyticsEnabled: checked } },
                "Preferencia de analíticas actualizada."
              )
            }}
          />
        }
      />
      <SettingsRow
        label="Reportes de fallos"
        description="Envía información cuando algo falla."
        icon={CrashReportsIcon}
        accent={PRIVACY.accent}
        trailing={
          <Switch
            checked={preferences.privacy.crashReportsEnabled}
            onCheckedChange={(checked) => {
              togglePreference(
                { privacy: { crashReportsEnabled: checked } },
                "Preferencia de reportes actualizada."
              )
            }}
          />
        }
      />
      <SettingsRow
        label="Contribuir al conocimiento global de IA"
        description="Permite usar mensajes saneados para mejorar el conocimiento compartido. Puedes revocarlo cuando quieras."
        icon={BrainCircuit}
        accent={AI_CONSENT_ACCENT}
        disabled={consentDisabled}
        trailing={
          <Switch
            checked={consentQuery.data?.contributeToGlobalKnowledge ?? true}
            onCheckedChange={(checked) => consentMutation.mutate(checked)}
            disabled={consentDisabled}
          />
        }
      />
    </SettingsSection>
  )
}
