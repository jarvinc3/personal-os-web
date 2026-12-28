"use client"

import { FINANCE_APP_NAV } from "@/src/modules/finance"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import {
  Collapsible,
  CollapsibleContent,
  COLLAPSIBLE_CHEVRON_MOTION_CLASS,
} from "@/src/shared/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/src/shared/components/ui/dropdown-menu"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/src/shared/components/ui/sidebar"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { isModuleSectionActive } from "@/src/shared/lib/nav/module-nav-active"
import { cn } from "@/src/shared/lib/utils"
import type {
  ModuleNavItem,
  ModuleSlug,
} from "@/src/shared/types/module-nav.types"
import {
  BrainCircuit,
  ChevronRight,
  Home,
  type LucideIcon,
  Settings,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"

import { useCloseSidebarOnNavigate } from "./use-close-sidebar-on-navigate"

export type SidebarNavItem = {
  title: string
  url: string
  icon?: LucideIcon
  items?: ModuleNavItem[]
}

export const SIDEBAR_MAIN_ITEMS: SidebarNavItem[] = [
  {
    title: "Inicio",
    url: APP_ROUTES.app.home,
    icon: Home,
  },
  {
    title: "Inteligencia",
    url: APP_ROUTES.app.intelligence,
    icon: BrainCircuit,
  },
  {
    title: "Ajustes",
    url: APP_ROUTES.app.settings,
    icon: Settings,
  },
]

/** Sections shown inside an app; only Finanzas declares them today. */
export const APP_SECTIONS: Partial<Record<ModuleSlug, ModuleNavItem[]>> = {
  finance: FINANCE_APP_NAV.items,
}

export function SidebarNav({
  groupLabel,
  items,
}: {
  groupLabel: string
  items: SidebarNavItem[]
}) {
  const pathname = usePathname()
  const closeSidebarOnNavigate = useCloseSidebarOnNavigate()

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{groupLabel}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const sections = item.items ?? []
            const isUnderRoot =
              pathname === item.url || pathname.startsWith(`${item.url}/`)

            if (sections.length === 0) {
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    isActive={isUnderRoot}
                    render={
                      <Link
                        href={item.url}
                        className="relative"
                        onClick={closeSidebarOnNavigate}
                      />
                    }
                  >
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                    <LinkPendingOverlay />
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            }

            return (
              <SidebarNavCollapsibleItem
                key={`${item.title}-${isUnderRoot}`}
                item={item}
                pathname={pathname}
                isUnderRoot={isUnderRoot}
              />
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

function SidebarNavCollapsibleItem({
  item,
  pathname,
  isUnderRoot,
}: {
  item: SidebarNavItem
  pathname: string
  isUnderRoot: boolean
}) {
  const [isOpen, setIsOpen] = useState(isUnderRoot)
  const sections = item.items ?? []
  const { isMobile, state } = useSidebar()
  const closeSidebarOnNavigate = useCloseSidebarOnNavigate()
  const showSectionsMenu = !isMobile && state === "collapsed"

  if (showSectionsMenu) {
    return (
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            id={`nav-menu-${item.url.slice(1)}`}
            render={
              <SidebarMenuButton
                isActive={isUnderRoot}
                size="default"
                className="h-9"
                aria-label={item.title}
              />
            }
          >
            {item.icon && <item.icon />}
            <span>{item.title}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="right"
            align="start"
            sideOffset={8}
            className="min-w-48"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel>{item.title}</DropdownMenuLabel>
              {sections.map((section) => (
                <DropdownMenuItem
                  key={section.href}
                  render={<Link href={section.href} className="relative" />}
                  className={
                    isModuleSectionActive(section, pathname)
                      ? "bg-accent text-accent-foreground"
                      : undefined
                  }
                >
                  {section.icon && <section.icon />}
                  <span>{section.label}</span>
                  <LinkPendingOverlay />
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    )
  }

  return (
    <SidebarMenuItem>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <SidebarMenuButton
          isActive={isUnderRoot}
          size="default"
          className="h-9"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
        >
          {item.icon && <item.icon />}
          <span>{item.title}</span>
          <ChevronRight
            className={cn(
              "ml-auto size-4 group-data-[collapsible=icon]:hidden",
              COLLAPSIBLE_CHEVRON_MOTION_CLASS,
              isOpen && "rotate-90"
            )}
          />
        </SidebarMenuButton>
        {/* Fixed id: the auto-generated one changes between server and client and breaks hydration. */}
        <CollapsibleContent id={`nav-panel-${item.url.slice(1)}`}>
          <SidebarMenuSub>
            {sections.map((section) => (
              <SidebarMenuSubItem key={section.href}>
                <SidebarMenuSubButton
                  render={
                    <Link
                      href={section.href}
                      className="relative"
                      onClick={closeSidebarOnNavigate}
                    />
                  }
                  isActive={isModuleSectionActive(section, pathname)}
                >
                  {section.icon && <section.icon />}
                  <span>{section.label}</span>
                  <LinkPendingOverlay />
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </SidebarMenuItem>
  )
}
