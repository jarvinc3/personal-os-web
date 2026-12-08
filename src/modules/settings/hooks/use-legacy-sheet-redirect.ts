"use client"

import { MODULE_SHEET_PARAM_KEYS } from "@/src/modules/settings/constants/module-sheet-keys"
import {
  APP_ROUTES,
  settingsModuleHref,
} from "@/src/shared/constants/app-routes"
import { MODULE_SLUGS_ORDER } from "@/src/shared/constants/module-registry"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect } from "react"

const LEGACY_SHEET_ROUTES: Record<string, string> = {
  "account-sheet": APP_ROUTES.app.settingsAccount,
  "theme-sheet": APP_ROUTES.app.settingsAppearance,
  "quiet-hours-sheet": APP_ROUTES.app.settingsNotifications,
  "time-zone-sheet": APP_ROUTES.app.settingsRegional,
  "delete-account-sheet": APP_ROUTES.app.settingsPrivacy,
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
    const sectionRoute = LEGACY_SHEET_ROUTES[sheet]
    if (sectionRoute) {
      router.replace(`${sectionRoute}?sheet=${encodeURIComponent(sheet)}`)
    }
  }, [router, searchParams])
}
