"use client"

import {
  deactivatePushTokenIfPresent,
  DevicePushSettingsRow,
} from "@/src/modules/notifications"
import { SettingsRow } from "@/src/modules/settings/components/layout/settings-row"
import { SettingsSection } from "@/src/modules/settings/components/layout/settings-section"
import { SettingsSecondaryPage } from "@/src/modules/settings/components/layout/settings-secondary-page"
import { EditQuietHoursSheet } from "@/src/modules/settings/components/sheets/edit-quiet-hours-sheet"
import { SETTINGS_REGISTRY } from "@/src/modules/settings/constants/settings-metadata"
import { SETTINGS_SHEET_KEYS } from "@/src/modules/settings/constants/sheet-keys"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { usePreferenceToggle } from "@/src/modules/settings/hooks/use-preference-toggle"
import { useProfile } from "@/src/modules/settings/hooks/use-profile"
import {
  channelPreferenceChange,
  quietHoursPreferenceChange,
} from "@/src/modules/settings/lib/preferences/notification-preference"
import { SettingsGate } from "@/src/modules/settings/layout/settings-gate"
import { Switch } from "@/src/shared/components/ui/switch"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { formatTimeRange } from "@/src/shared/lib/format/date-format"

const NOTIFICATIONS = SETTINGS_REGISTRY.notifications
const PushIcon = NOTIFICATIONS.rows.push.icon
const EmailIcon = NOTIFICATIONS.rows.email.icon
const InAppIcon = NOTIFICATIONS.rows.inApp.icon
const QuietHoursIcon = NOTIFICATIONS.rows.quietHoursEnabled.icon
const QuietHoursScheduleIcon = NOTIFICATIONS.rows.quietHoursSchedule.icon

export function NotificationsSettingsScreen() {
  return (
    <SettingsGate>
      <NotificationsSettingsScreenBody />
    </SettingsGate>
  )
}

function NotificationsSettingsScreenBody() {
  const locale = useFormatLocale()
  const { preferences } = useProfile()
  const togglePreference = usePreferenceToggle()
  const { open: openQuietHoursSheet, setOpen: setOpenQuietHoursSheet } =
    useSheetParam(SETTINGS_SHEET_KEYS.quietHours)
  const quietHours = preferences.notifications.quietHours
  const channels = preferences.notifications.channels

  const channelRows = [
    {
      key: "push",
      label: "Push",
      description: "Avisos en el teléfono.",
      icon: PushIcon,
      enabled: channels.push,
      onChange: (checked: boolean) => {
        if (!checked) {
          void deactivatePushTokenIfPresent()
        }
        const change = channelPreferenceChange("push", checked)
        togglePreference(change.patch, change.successMessage)
      },
    },
    {
      key: "email",
      label: "Email",
      description: "Resumen y avisos por correo.",
      icon: EmailIcon,
      enabled: channels.email,
      onChange: (checked: boolean) => {
        const change = channelPreferenceChange("email", checked)
        togglePreference(change.patch, change.successMessage)
      },
    },
    {
      key: "inApp",
      label: "In-App",
      description: "Avisos dentro de la app.",
      icon: InAppIcon,
      enabled: channels.inApp,
      onChange: (checked: boolean) => {
        const change = channelPreferenceChange("inApp", checked)
        togglePreference(change.patch, change.successMessage)
      },
    },
  ]

  return (
    <SettingsSecondaryPage title="Notificaciones">
      <SettingsSection title="Canales">
        {channelRows.map(
          ({ key, label, description, icon, enabled, onChange }) => (
            <SettingsRow
              key={key}
              label={label}
              description={description}
              icon={icon}
              accent={NOTIFICATIONS.accent}
              trailing={<Switch checked={enabled} onCheckedChange={onChange} />}
            />
          )
        )}
      </SettingsSection>

      <SettingsSection title="Horario silencioso">
        <SettingsRow
          label="Horario silencioso"
          description="Pausa los avisos en el rango elegido."
          icon={QuietHoursIcon}
          accent={NOTIFICATIONS.accent}
          trailing={
            <Switch
              checked={quietHours.enabled}
              onCheckedChange={(checked) => {
                const change = quietHoursPreferenceChange(checked)
                togglePreference(change.patch, change.successMessage)
              }}
            />
          }
        />
        {quietHours.enabled ? (
          <SettingsRow
            label="Rango horario"
            icon={QuietHoursScheduleIcon}
            accent={NOTIFICATIONS.accent}
            value={formatTimeRange({
              start: quietHours.start,
              end: quietHours.end,
              locale,
            })}
            onPress={() => setOpenQuietHoursSheet(true)}
          />
        ) : null}
      </SettingsSection>

      <SettingsSection title="Este dispositivo" divided={false}>
        <DevicePushSettingsRow accentColor={NOTIFICATIONS.accent} />
      </SettingsSection>

      <EditQuietHoursSheet
        open={openQuietHoursSheet}
        onOpenChange={setOpenQuietHoursSheet}
      />
    </SettingsSecondaryPage>
  )
}
