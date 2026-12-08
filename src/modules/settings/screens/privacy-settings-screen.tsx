"use client"

import { useAuthGuard } from "@/src/modules/auth"
import { SettingsRow } from "@/src/modules/settings/components/layout/settings-row"
import { SettingsSection } from "@/src/modules/settings/components/layout/settings-section"
import { SettingsSecondaryPage } from "@/src/modules/settings/components/layout/settings-secondary-page"
import { PrivacyPreferencesSection } from "@/src/modules/settings/components/privacy-preferences-section"
import { DeleteAccountSheet } from "@/src/modules/settings/components/sheets/delete-account-sheet"
import { WipeDataSheet } from "@/src/modules/settings/components/sheets/wipe-data-sheet"
import { SETTINGS_REGISTRY } from "@/src/modules/settings/constants/settings-metadata"
import { SETTINGS_SHEET_KEYS } from "@/src/modules/settings/constants/sheet-keys"
import { useProfile } from "@/src/modules/settings/hooks/use-profile"
import { SettingsGate } from "@/src/modules/settings/layout/settings-gate"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

const DANGER = SETTINGS_REGISTRY.danger
const WipeDataIcon = DANGER.rows.wipeData.icon
const DeleteAccountIcon = DANGER.rows.deleteAccount.icon

export function PrivacySettingsScreen() {
  return (
    <SettingsGate>
      <PrivacySettingsScreenBody />
    </SettingsGate>
  )
}

function PrivacySettingsScreenBody() {
  const { user } = useAuthGuard()
  const { profileQuery } = useProfile()
  const { open: openDeleteAccountSheet, setOpen: setOpenDeleteAccountSheet } =
    useSheetParam(SETTINGS_SHEET_KEYS.deleteAccount)
  const { open: openWipeAllSheet, setOpen: setOpenWipeAllSheet } =
    useSheetParam(SETTINGS_SHEET_KEYS.wipeData)
  const displayEmail = profileQuery.data?.email ?? user?.email ?? ""

  const dataRows = [
    {
      key: "wipeData",
      label: "Vaciar todos los datos",
      description: "Elige qué ramas de datos vaciar de todas las apps.",
      icon: WipeDataIcon,
      onPress: () => setOpenWipeAllSheet(true),
    },
    {
      key: "deleteAccount",
      label: "Eliminar la cuenta",
      description: "Borra la cuenta y todos sus datos. No se puede deshacer.",
      icon: DeleteAccountIcon,
      onPress: () => setOpenDeleteAccountSheet(true),
    },
  ]

  return (
    <SettingsSecondaryPage title="Privacidad y datos">
      <PrivacyPreferencesSection />

      <SettingsSection
        title="Tus datos"
        description="Estas acciones afectan a toda la cuenta."
      >
        {dataRows.map(({ key, label, description, icon, onPress }) => (
          <SettingsRow
            key={key}
            label={label}
            description={description}
            icon={icon}
            accent={DANGER.accent}
            destructive
            onPress={onPress}
          />
        ))}
      </SettingsSection>

      <WipeDataSheet
        open={openWipeAllSheet}
        onOpenChange={setOpenWipeAllSheet}
        email={displayEmail}
        title="Vaciar todos los datos"
        description="Borra las ramas de datos que elijas. La cuenta se conserva."
      />
      <DeleteAccountSheet
        open={openDeleteAccountSheet}
        onOpenChange={setOpenDeleteAccountSheet}
        email={displayEmail}
      />
    </SettingsSecondaryPage>
  )
}
