"use client"

import { SettingsRow } from "@/src/modules/settings/components/layout/settings-row"
import { SettingsSection } from "@/src/modules/settings/components/layout/settings-section"
import { SettingsSecondaryPage } from "@/src/modules/settings/components/layout/settings-secondary-page"
import { EditAppearanceStyleSheet } from "@/src/modules/settings/components/sheets/edit-appearance-style-sheet"
import { EditPrimaryColorSheet } from "@/src/modules/settings/components/sheets/edit-primary-color-sheet"
import { EditThemeSheet } from "@/src/modules/settings/components/sheets/edit-theme-sheet"
import {
  getThemeOptionLabel,
  SETTINGS_REGISTRY,
} from "@/src/modules/settings/constants/settings-metadata"
import { SETTINGS_SHEET_KEYS } from "@/src/modules/settings/constants/sheet-keys"
import { useProfile } from "@/src/modules/settings/hooks/use-profile"
import { getSettingValue } from "@/src/modules/settings/lib/module/settings-value"
import { SettingsGate } from "@/src/modules/settings/layout/settings-gate"
import type { ThemeValue } from "@/src/modules/settings/types/profile.types"
import { colorPaletteLabel, findAppearanceStyle } from "@/src/shared/appearance"
import { usePendingNavigation } from "@/src/shared/components/shell/navigation-pending"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import {
  ChartLineIcon,
  ComponentIcon,
  GalleryVerticalEndIcon,
} from "lucide-react"

const APPEARANCE = SETTINGS_REGISTRY.appearance
const ThemeIcon = APPEARANCE.rows.theme.icon
const StyleIcon = APPEARANCE.rows.style.icon
const PrimaryColorIcon = APPEARANCE.rows.primaryColor.icon
const REFERENCE_ROWS = [
  {
    key: "cards",
    label: "Galería de cards",
    description: "Cada entidad con sus variantes.",
    icon: GalleryVerticalEndIcon,
    href: APP_ROUTES.app.settingsAppearanceCards,
  },
  {
    key: "charts",
    label: "Galería de gráficas",
    description: "Cada tipo con sus variantes y datos de ejemplo.",
    icon: ChartLineIcon,
    href: APP_ROUTES.app.settingsAppearanceCharts,
  },
  {
    key: "components",
    label: "Galería de componentes",
    description: "Los componentes compartidos, con datos de ejemplo.",
    icon: ComponentIcon,
    href: APP_ROUTES.app.settingsAppearanceComponents,
  },
]

export function AppearanceSettingsScreen() {
  return (
    <SettingsGate>
      <AppearanceSettingsScreenBody />
    </SettingsGate>
  )
}

function AppearanceSettingsScreenBody() {
  const { preferences } = useProfile()
  const { navigate, isPending } = usePendingNavigation()
  const { open: openThemeSheet, setOpen: setOpenThemeSheet } = useSheetParam(
    SETTINGS_SHEET_KEYS.theme
  )
  const { open: openStyleSheet, setOpen: setOpenStyleSheet } = useSheetParam(
    SETTINGS_SHEET_KEYS.style
  )
  const { open: openColorSheet, setOpen: setOpenColorSheet } = useSheetParam(
    SETTINGS_SHEET_KEYS.primaryColor
  )
  const themeValue = getSettingValue<ThemeValue>(preferences.theme)
  const { style, primaryColor } = preferences.theme
  const styleOption = findAppearanceStyle(style)

  return (
    <SettingsSecondaryPage title="Apariencia">
      <SettingsSection title="Apariencia">
        <SettingsRow
          label="Modo"
          description="Claro, oscuro o el que use el dispositivo."
          icon={ThemeIcon}
          accent={APPEARANCE.accent}
          value={getThemeOptionLabel(themeValue)}
          onPress={() => setOpenThemeSheet(true)}
        />
        <SettingsRow
          label="Estilo visual"
          description="Formas, bordes y sombras de la interfaz."
          icon={StyleIcon}
          accent={APPEARANCE.accent}
          value={styleOption?.label ?? style}
          onPress={() => setOpenStyleSheet(true)}
        />
        <SettingsRow
          label="Color primario"
          description="Botones, enlaces y acentos de la app."
          icon={PrimaryColorIcon}
          accent={APPEARANCE.accent}
          value={colorPaletteLabel(primaryColor)}
          onPress={() => setOpenColorSheet(true)}
          trailing={
            <span
              aria-hidden
              className="size-5 shrink-0 rounded-full border border-border"
              style={{ backgroundColor: primaryColor }}
            />
          }
        />
      </SettingsSection>

      <SettingsSection title="Referencia">
        {REFERENCE_ROWS.map(({ key, label, description, icon, href }) => (
          <SettingsRow
            key={key}
            label={label}
            description={description}
            icon={icon}
            accent={APPEARANCE.accent}
            disabled={isPending}
            onPress={() => navigate(href)}
          />
        ))}
      </SettingsSection>

      <EditThemeSheet open={openThemeSheet} onOpenChange={setOpenThemeSheet} />
      <EditAppearanceStyleSheet
        open={openStyleSheet}
        onOpenChange={setOpenStyleSheet}
      />
      <EditPrimaryColorSheet
        open={openColorSheet}
        onOpenChange={setOpenColorSheet}
      />
    </SettingsSecondaryPage>
  )
}
