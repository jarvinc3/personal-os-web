"use client"

import { SettingsRow } from "@/src/modules/settings/components/layout/settings-row"
import { SettingsSection } from "@/src/modules/settings/components/layout/settings-section"
import { SETTINGS_REGISTRY } from "@/src/modules/settings/constants/settings-metadata"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { Bell, Gauge, Globe, Palette, ShieldCheck, User } from "lucide-react"

const SETTINGS_MENU = [
  {
    label: "Perfil y cuenta",
    description: "Nombre, foto, correo y sesión.",
    icon: User,
    accent: SETTINGS_REGISTRY.account.accent,
    href: APP_ROUTES.app.settingsAccount,
  },
  {
    label: "Preferencias regionales",
    description: "Zona horaria, idioma y moneda.",
    icon: Globe,
    accent: SETTINGS_REGISTRY.account.accent,
    href: APP_ROUTES.app.settingsRegional,
  },
  {
    label: "Apariencia",
    description: "Modo, estilo y color de la app.",
    icon: Palette,
    accent: SETTINGS_REGISTRY.appearance.accent,
    href: APP_ROUTES.app.settingsAppearance,
  },
  {
    label: "Notificaciones",
    description: "Canales, horario silencioso y push.",
    icon: Bell,
    accent: SETTINGS_REGISTRY.notifications.accent,
    href: APP_ROUTES.app.settingsNotifications,
  },
  {
    label: "Agente e IA",
    description: "Lo que el agente recuerda de ti.",
    icon: SETTINGS_REGISTRY.ai.rows.memories.icon,
    accent: SETTINGS_REGISTRY.ai.accent,
    href: APP_ROUTES.app.settingsAi,
  },
  {
    label: "Privacidad y datos",
    description: "Analíticas, vaciado y eliminación de la cuenta.",
    icon: ShieldCheck,
    accent: SETTINGS_REGISTRY.privacy.accent,
    href: APP_ROUTES.app.settingsPrivacy,
  },
  {
    label: "Uso",
    description: "Consumo y costo de la clasificación de correos.",
    icon: Gauge,
    accent: SETTINGS_REGISTRY.ai.accent,
    href: APP_ROUTES.app.settingsUsage,
  },
] as const

type SettingsMenuProps = {
  onNavigate: (href: string) => void
  disabled: boolean
}

export function SettingsMenu({ onNavigate, disabled }: SettingsMenuProps) {
  return (
    <SettingsSection title="Ajustes">
      {SETTINGS_MENU.map(({ href, label, description, icon, accent }) => (
        <SettingsRow
          key={href}
          label={label}
          description={description}
          icon={icon}
          accent={accent}
          disabled={disabled}
          onPress={() => onNavigate(href)}
        />
      ))}
    </SettingsSection>
  )
}
