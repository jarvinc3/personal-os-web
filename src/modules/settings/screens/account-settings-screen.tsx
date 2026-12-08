"use client"

import { useAuthGuard } from "@/src/modules/auth"
import { SettingsRow } from "@/src/modules/settings/components/layout/settings-row"
import { SettingsSection } from "@/src/modules/settings/components/layout/settings-section"
import { SettingsSessionSection } from "@/src/modules/settings/components/layout/settings-session-section"
import { SettingsSecondaryPage } from "@/src/modules/settings/components/layout/settings-secondary-page"
import { EditAccountSheet } from "@/src/modules/settings/components/sheets/edit-account-sheet"
import { SETTINGS_REGISTRY } from "@/src/modules/settings/constants/settings-metadata"
import { SETTINGS_SHEET_KEYS } from "@/src/modules/settings/constants/sheet-keys"
import { useProfile } from "@/src/modules/settings/hooks/use-profile"
import { SettingsGate } from "@/src/modules/settings/layout/settings-gate"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/src/shared/components/ui/avatar"
import { Button } from "@/src/shared/components/ui/button"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { Edit, Mail } from "lucide-react"

const ACCOUNT = SETTINGS_REGISTRY.account
const ProfileIcon = ACCOUNT.rows.fullName.icon

export function AccountSettingsScreen() {
  return (
    <SettingsGate>
      <AccountSettingsScreenBody />
    </SettingsGate>
  )
}

function AccountSettingsScreenBody() {
  const { user } = useAuthGuard()
  const { profileQuery } = useProfile()
  const profile = profileQuery.data
  const displayName = profile?.fullName ?? user?.fullName ?? "Usuario"
  const displayEmail = profile?.email ?? user?.email ?? ""
  const { open: openAccountSheet, setOpen: setOpenAccountSheet } =
    useSheetParam(SETTINGS_SHEET_KEYS.account)

  return (
    <SettingsSecondaryPage title="Perfil y cuenta">
      <div className="flex flex-col items-center gap-4 py-2">
        <div className="relative">
          <Avatar className="size-24">
            {profile?.avatarUrl ? (
              <AvatarImage src={profile.avatarUrl} alt={displayName} />
            ) : null}
            <AvatarFallback className="text-base font-semibold">
              {displayName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <Button
            size="icon"
            type="button"
            variant="secondary"
            className="absolute top-0 right-0 bg-muted"
            aria-label="Editar perfil"
            onClick={() => setOpenAccountSheet(true)}
          >
            <Edit className="size-3.5 text-foreground" />
          </Button>
        </div>
        <div className="flex flex-col items-center gap-1">
          <p className="text-2xl font-semibold">{displayName}</p>
          <p className="text-xs text-muted-foreground">{displayEmail}</p>
        </div>
      </div>

      <SettingsSection title="Cuenta">
        <SettingsRow
          label="Perfil"
          description="Nombre y foto de la cuenta."
          icon={ProfileIcon}
          accent={ACCOUNT.accent}
          value={displayName}
          valueClassName="text-xs"
          onPress={() => setOpenAccountSheet(true)}
        />
        <SettingsRow
          label="Correo"
          description="El correo de acceso no se cambia desde aquí."
          icon={Mail}
          accent={ACCOUNT.accent}
          value={displayEmail}
          valueClassName="max-w-[50vw] truncate text-xs md:max-w-[18rem] md:text-right"
        />
      </SettingsSection>

      <SettingsSessionSection />

      <EditAccountSheet
        open={openAccountSheet}
        onOpenChange={setOpenAccountSheet}
        email={displayEmail}
      />
    </SettingsSecondaryPage>
  )
}
