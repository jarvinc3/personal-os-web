"use client"

import { useProfile } from "@/src/modules/settings/hooks/use-profile"
import { Sidebar, SidebarContent } from "@/src/shared/components/ui/sidebar"
import { SidebarFooterActions } from "@/src/shared/components/shell/sidebar/sidebar-footer"
import {
  APP_SECTIONS,
  SIDEBAR_MAIN_ITEMS,
  SidebarNav,
  type SidebarNavItem,
} from "@/src/shared/components/shell/sidebar/sidebar-nav"
import { SidebarProfile } from "@/src/shared/components/shell/sidebar/sidebar-profile"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { enabledAppEntries } from "@/src/shared/lib/nav/enabled-app-nav"
import type { ModuleSlug } from "@/src/shared/types/module-nav.types"
import { Monitor } from "lucide-react"

export function AppSidebar() {
  const { userModules } = useProfile()
  const enabledSlugs = userModules.reduce<ModuleSlug[]>((slugs, module) => {
    if (module.isEnabled && module.slug !== "ai") {
      slugs.push(module.slug)
    }
    return slugs
  }, [])
  const applications: SidebarNavItem[] = [
    ...enabledAppEntries(enabledSlugs).map((entry) => ({
      title: entry.label,
      url: entry.href,
      icon: entry.icon,
      items: APP_SECTIONS[entry.slug],
    })),
    {
      title: "Keep Awake",
      url: APP_ROUTES.app.keepAwake,
      icon: Monitor,
    },
  ]

  return (
    <Sidebar variant="floating" collapsible="icon">
      <SidebarProfile />
      <SidebarContent>
        <SidebarNav groupLabel="Menú principal" items={SIDEBAR_MAIN_ITEMS} />
        <SidebarNav groupLabel="Aplicaciones" items={applications} />
      </SidebarContent>
      <SidebarFooterActions />
    </Sidebar>
  )
}
