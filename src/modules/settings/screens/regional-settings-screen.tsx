"use client"

import { SettingsRow } from "@/src/modules/settings/components/layout/settings-row"
import { SettingsSection } from "@/src/modules/settings/components/layout/settings-section"
import { SettingsSecondaryPage } from "@/src/modules/settings/components/layout/settings-secondary-page"
import { EditLocaleSheet } from "@/src/modules/settings/components/sheets/edit-locale-sheet"
import { EditTimeZoneSheet } from "@/src/modules/settings/components/sheets/edit-time-zone-sheet"
import { EditWeekStartSheet } from "@/src/modules/settings/components/sheets/edit-week-start-sheet"
import { SETTINGS_REGISTRY } from "@/src/modules/settings/constants/settings-metadata"
import { SETTINGS_SHEET_KEYS } from "@/src/modules/settings/constants/sheet-keys"
import { useProfile } from "@/src/modules/settings/hooks/use-profile"
import { useUserModuleConfig } from "@/src/modules/settings/hooks/use-user-module-config"
import { useWeekStartsOn } from "@/src/modules/settings/hooks/use-week-starts-on"
import {
  DEFAULT_LOCALE,
  localeLabel,
} from "@/src/modules/settings/lib/preferences/locale-options"
import { weekStartsOnLabel } from "@/src/modules/settings/lib/preferences/week-starts-on"
import { SettingsGate } from "@/src/modules/settings/layout/settings-gate"
import { usePendingNavigation } from "@/src/shared/components/shell/navigation-pending"
import { settingsModuleHref } from "@/src/shared/constants/app-routes"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { Coins, Globe } from "lucide-react"

const REGIONAL_ACCENT = SETTINGS_REGISTRY.account.accent
const TimeZoneIcon = SETTINGS_REGISTRY.account.rows.timeZone.icon
const WeekStartIcon = SETTINGS_REGISTRY.account.rows.weekStartsOn.icon

export function RegionalSettingsScreen() {
  return (
    <SettingsGate>
      <RegionalSettingsScreenBody />
    </SettingsGate>
  )
}

function RegionalSettingsScreenBody() {
  const { profileQuery, preferences } = useProfile()
  const { config } = useUserModuleConfig("finance")
  const { navigate, isPending } = usePendingNavigation()
  const { open: openTimeZoneSheet, setOpen: setOpenTimeZoneSheet } =
    useSheetParam(SETTINGS_SHEET_KEYS.timeZone)
  const { open: openLocaleSheet, setOpen: setOpenLocaleSheet } = useSheetParam(
    SETTINGS_SHEET_KEYS.locale
  )
  const { open: openWeekStartSheet, setOpen: setOpenWeekStartSheet } =
    useSheetParam(SETTINGS_SHEET_KEYS.weekStart)

  const profile = profileQuery.data
  const timeZone = profile?.timezone?.trim() || "Sin definir"
  const locale = localeLabel(profile?.locale)
  const storedWeekStart = preferences.regional.weekStartsOn
  const weekStart = useWeekStartsOn()
  const weekStartValue =
    storedWeekStart === null
      ? `${weekStartsOnLabel(weekStart)} (según la región)`
      : weekStartsOnLabel(weekStart)

  const regionRows = [
    {
      key: "timeZone",
      label: "Zona horaria",
      description: "Las fechas y horas se muestran en esta zona.",
      value: timeZone,
      icon: TimeZoneIcon,
      onPress: () => setOpenTimeZoneSheet(true),
    },
    {
      key: "locale",
      label: "Idioma",
      description: "Idioma y formatos regionales de la app.",
      value: locale,
      icon: Globe,
      onPress: () => setOpenLocaleSheet(true),
    },
    {
      key: "weekStartsOn",
      label: "Primer día de la semana",
      description: "Se usa en calendarios y en las semanas de la app.",
      value: weekStartValue,
      icon: WeekStartIcon,
      onPress: () => setOpenWeekStartSheet(true),
    },
  ]

  return (
    <SettingsSecondaryPage title="Preferencias regionales">
      <SettingsSection title="Región">
        {regionRows.map(({ key, label, description, value, icon, onPress }) => (
          <SettingsRow
            key={key}
            label={label}
            description={description}
            icon={icon}
            accent={REGIONAL_ACCENT}
            value={value}
            onPress={onPress}
          />
        ))}
      </SettingsSection>

      <SettingsSection title="Moneda" divided={false}>
        <SettingsRow
          label="Moneda por defecto"
          description="La moneda principal de Finanzas."
          icon={Coins}
          accent={REGIONAL_ACCENT}
          value={config.baseCurrency}
          valueClassName="text-xs"
          disabled={isPending}
          onPress={() => navigate(settingsModuleHref("finance"))}
        />
      </SettingsSection>

      <EditTimeZoneSheet
        open={openTimeZoneSheet}
        onOpenChange={setOpenTimeZoneSheet}
      />
      <EditLocaleSheet
        key={profile?.locale ?? DEFAULT_LOCALE}
        open={openLocaleSheet}
        onOpenChange={setOpenLocaleSheet}
      />
      <EditWeekStartSheet
        key={storedWeekStart ?? "auto"}
        open={openWeekStartSheet}
        onOpenChange={setOpenWeekStartSheet}
      />
    </SettingsSecondaryPage>
  )
}
