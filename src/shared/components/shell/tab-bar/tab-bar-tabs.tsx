"use client"

import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { cn } from "@/src/shared/lib/utils"
import type { ModuleNavItem } from "@/src/shared/types/module-nav.types"
import { motion } from "framer-motion"
import Link from "next/link"

import { TAB_BAR_EASE, TAB_BAR_FADE_DURATION } from "./tab-bar-motion"

const TAB_FADE_MS = Math.round(TAB_BAR_FADE_DURATION * 1000)

type TabBarTabsProps = {
  items: ModuleNavItem[]
  activeHref: string | undefined
  visualHref: string | undefined
  reduceMotion: boolean
  onItemPrefetch?: (href: string) => void
}

export function TabBarTabs({
  items,
  activeHref,
  visualHref,
  reduceMotion,
  onItemPrefetch,
}: TabBarTabsProps) {
  const fade = {
    duration: reduceMotion ? 0 : TAB_BAR_FADE_DURATION,
    ease: TAB_BAR_EASE,
  }
  const transitionDuration = reduceMotion ? "0ms" : `${TAB_FADE_MS}ms`

  return (
    <motion.ul
      key="tabs"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={fade}
      className="flex items-center gap-1 p-1.5"
    >
      {items.map((item) => {
        const isCurrent = item.href === activeHref
        const isVisual = item.href === visualHref
        const Icon = item.icon

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isCurrent ? "page" : undefined}
              aria-label={item.label}
              onPointerEnter={() => onItemPrefetch?.(item.href)}
              onFocus={() => onItemPrefetch?.(item.href)}
              className={cn(
                "relative flex h-9 items-center justify-center rounded-full px-3 transition-colors ease-out motion-reduce:transition-none",
                isVisual ? "text-foreground" : "text-muted-foreground"
              )}
              style={{ transitionDuration }}
            >
              <span
                aria-hidden
                className={cn(
                  "absolute inset-0 rounded-full bg-background shadow-sm transition-opacity ease-out motion-reduce:transition-none",
                  isVisual ? "opacity-100" : "opacity-0"
                )}
                style={{ transitionDuration }}
              />
              <Icon className="relative z-10 size-5 shrink-0" aria-hidden />
              <span
                aria-hidden
                className={cn(
                  "relative z-10 grid transition-[grid-template-columns,opacity] ease-out motion-reduce:transition-none",
                  isVisual
                    ? "grid-cols-[1fr] opacity-100"
                    : "grid-cols-[0fr] opacity-0"
                )}
                style={{ transitionDuration }}
              >
                <span className="overflow-hidden">
                  <span className="block pl-1.5 text-sm font-medium whitespace-nowrap">
                    {item.label}
                  </span>
                </span>
              </span>
              <LinkPendingOverlay />
            </Link>
          </li>
        )
      })}
    </motion.ul>
  )
}
