"use client"

import { useAuthGuard } from "@/src/modules/auth"
import { useIntelligenceRole } from "@/src/modules/intelligence"
import { SettingsRow } from "@/src/modules/settings/components/layout/settings-row"
import { SettingsSection } from "@/src/modules/settings/components/layout/settings-section"
import { SettingsSessionSection } from "@/src/modules/settings/components/layout/settings-session-section"
import { ModuleSettingsRows } from "@/src/modules/settings/components/profile-ui"
import { SettingsMenu } from "@/src/modules/settings/components/settings-menu"
import { SETTINGS_REGISTRY } from "@/src/modules/settings/constants/settings-metadata"
import { useLegacySheetRedirect } from "@/src/modules/settings/hooks/use-legacy-sheet-redirect"
import { useProfile } from "@/src/modules/settings/hooks/use-profile"
import { SettingsGate } from "@/src/modules/settings/layout/settings-gate"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/src/shared/components/ui/avatar"
import { Badge } from "@/src/shared/components/ui/badge"
import { usePendingNavigation } from "@/src/shared/components/shell/navigation-pending"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import {
  LANDING_LEGAL_PATHS,
  landingUrl,
} from "@/src/shared/constants/landing.mjs"
import { ExternalLink, type LucideIcon } from "lucide-react"

const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "1.0.0"
const APP_ENV =
  process.env.NODE_ENV === "development"
    ? "development"
    : (process.env.NEXT_PUBLIC_ENV ?? "preview")

const HelpCenterIcon = SETTINGS_REGISTRY.help.rows.center.icon
const LandingPageIcon = SETTINGS_REGISTRY.marketing.rows.landingPage.icon
const TermsIcon = SETTINGS_REGISTRY.marketing.rows.terms.icon
const PrivacyPolicyIcon = SETTINGS_REGISTRY.marketing.rows.privacyPolicy.icon

function openLanding(path: string = "/") {
  window.open(landingUrl(path), "_blank", "noopener,noreferrer")
}

type LandingLinkRowProps = {
  label: string
  icon: LucideIcon
  path?: string
}

/** Fila de Información: abre una página de la landing en otra pestaña. */
function LandingLinkRow({ label, icon, path }: LandingLinkRowProps) {
  return (
    <SettingsRow
      label={label}
      icon={icon}
      accent={SETTINGS_REGISTRY.marketing.accent}
      chevron={false}
      onPress={() => openLanding(path)}
      trailing={<ExternalLink className="size-4.5 text-muted-foreground" />}
    />
  )
}

export function SettingsScreen() {
  return (
    <SettingsGate>
      <SettingsScreenBody />
    </SettingsGate>
  )
}

function SettingsScreenBody() {
  const { user } = useAuthGuard()
  const { profileQuery } = useProfile()
  const { navigate, isPending } = usePendingNavigation()
  const { data: role } = useIntelligenceRole()
  useLegacySheetRedirect()
  const profile = profileQuery.data
  const displayName = profile?.fullName ?? user?.fullName ?? "Usuario"
  const displayEmail = profile?.email ?? user?.email ?? ""
  const showsDevelopment = role === "ADMIN" && APP_ENV !== "production"
  const ArchitectureIcon = SETTINGS_REGISTRY.development.rows.architecture.icon

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 pb-10 md:px-6">
      <div className="flex flex-col items-center gap-4 py-4">
        <Avatar className="size-20 md:size-24">
          {profile?.avatarUrl ? (
            <AvatarImage src={profile.avatarUrl} alt={displayName} />
          ) : null}
          <AvatarFallback className="text-base font-semibold">
            {displayName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col items-center gap-1">
          <p className="text-2xl font-semibold">{displayName}</p>
          <p className="text-xs text-muted-foreground">{displayEmail}</p>
        </div>
      </div>

      <SettingsMenu onNavigate={navigate} disabled={isPending} />

      <ModuleSettingsRows />

      <SettingsSection title="Ayuda">
        <SettingsRow
          label="Centro de ayuda"
          description="Glosario, guías y preguntas frecuentes."
          icon={HelpCenterIcon}
          accent={SETTINGS_REGISTRY.help.accent}
          disabled={isPending}
          onPress={() => navigate(APP_ROUTES.app.help)}
        />
      </SettingsSection>

      {showsDevelopment ? (
        <SettingsSection title="Desarrollo">
          <SettingsRow
            label="Arquitectura"
            description="Diagramas del sistema. Solo en desarrollo y preview."
            icon={ArchitectureIcon}
            accent={SETTINGS_REGISTRY.development.accent}
            disabled={isPending}
            onPress={() => navigate(APP_ROUTES.app.settingsArchitecture)}
          />
        </SettingsSection>
      ) : null}

      <SettingsSection title="Información">
        <LandingLinkRow label="Landing page" icon={LandingPageIcon} />
        <LandingLinkRow
          label="Términos de uso"
          icon={TermsIcon}
          path={LANDING_LEGAL_PATHS.terms}
        />
        <LandingLinkRow
          label="Política de privacidad"
          icon={PrivacyPolicyIcon}
          path={LANDING_LEGAL_PATHS.privacy}
        />
      </SettingsSection>

      <SettingsSessionSection />

      <div className="flex flex-col items-center justify-center gap-1 pb-6">
        <p className="text-xs text-muted-foreground">
          Entorno{" "}
          <span className="font-mono font-bold capitalize">{APP_ENV}</span>
        </p>
        <p className="text-xs text-muted-foreground">
          Versión <span className="font-mono font-bold">{APP_VERSION}</span>
        </p>
        <Badge variant="info">Beta</Badge>
      </div>
    </div>
  )
}
