"use client"

import { MODULE_SHEET_PARAM_KEYS } from "@/src/modules/settings/constants/module-sheet-keys"
import { SETTINGS_SHEET_KEYS } from "@/src/modules/settings/constants/sheet-keys"
import {
  APP_ROUTES,
  settingsModuleHref,
} from "@/src/shared/constants/app-routes"
import { MODULE_SLUGS_ORDER } from "@/src/shared/constants/module-registry"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect } from "react"

const LEGACY_SHEET_ROUTES: Record<string, { route: string; sheet: string }> = {
  "account-sheet": {
    route: APP_ROUTES.app.settingsAccount,
    sheet: SETTINGS_SHEET_KEYS.account,
  },
  "theme-sheet": {
    route: APP_ROUTES.app.settingsAppearance,
    sheet: SETTINGS_SHEET_KEYS.theme,
  },
  "quiet-hours-sheet": {
    route: APP_ROUTES.app.settingsNotifications,
    sheet: SETTINGS_SHEET_KEYS.quietHours,
  },
  "time-zone-sheet": {
    route: APP_ROUTES.app.settingsRegional,
    sheet: SETTINGS_SHEET_KEYS.timeZone,
  },
  "delete-account-sheet": {
    route: APP_ROUTES.app.settingsPrivacy,
    sheet: SETTINGS_SHEET_KEYS.deleteAccount,
  },
}

export function useLegacySheetRedirect() {
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const sheet = searchParams.get("sheet")
    if (!sheet) {
      return
    }
    const moduleSlug = MODULE_SLUGS_ORDER.find(
      (slug) => MODULE_SHEET_PARAM_KEYS[slug] === sheet
    )
    if (moduleSlug) {
      router.replace(settingsModuleHref(moduleSlug))
      return
    }
    const legacy = LEGACY_SHEET_ROUTES[sheet]
    if (legacy) {
      router.replace(
        `${legacy.route}?sheet=${encodeURIComponent(legacy.sheet)}`
      )
    }
  }, [router, searchParams])
}
