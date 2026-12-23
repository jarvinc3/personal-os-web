"use client"

import { needsWhiteTextShadow } from "@/src/shared/appearance"
import { AppHeaderTitle } from "@/src/shared/components/shell/header/app-header-title"
import { PrimaryHeader } from "@/src/shared/components/shell/header/primary-header"
import {
  SecondaryHeader,
  type SecondaryHeaderSurface,
} from "@/src/shared/components/shell/header/secondary-header"
import { resolvePageTitle } from "@/src/shared/components/shell/header/page-title"
import { useHeaderContext } from "@/src/shared/context/header-context"
import { useTabBarSelection } from "@/src/shared/context/tab-bar-context"
import { cn } from "@/src/shared/lib/utils"
import { usePathname, useRouter } from "next/navigation"
import { useTransition } from "react"

/** El mismo criterio que el hero: sobre un acento claro el texto va en negro. */
function accentSurfaceOf(accentColor?: string): SecondaryHeaderSurface {
  if (!accentColor) {
    return "none"
  }

  return needsWhiteTextShadow(accentColor) ? "light" : "dark"
}

export function AppHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { config } = useHeaderContext()
  const selection = useTabBarSelection()
  const [isBackPending, startBackTransition] = useTransition()

  const fallbackTitle = resolvePageTitle(pathname)
  const title = config.title ?? fallbackTitle

  const handleBack = () => {
    startBackTransition(() => {
      ;(config.onBack ?? (() => router.back()))()
    })
  }

  const accentColor =
    config.variant === "secondary" ? config.accentColor : undefined
  const accentSurface = accentSurfaceOf(accentColor)

  return (
    <header
      data-header-variant={config.variant}
      className={cn(
        "sticky top-0 z-40 flex h-(--header-height) shrink-0 items-center gap-2 bg-background py-2.5",
        accentColor && "bg-transparent",
        accentSurface === "dark" && "text-white",
        accentSurface === "light" && "text-black"
      )}
      style={accentColor ? { background: accentColor } : undefined}
    >
      {config.variant === "secondary" ? (
        <SecondaryHeader
          title={title}
          actions={config.actions}
          onBack={handleBack}
          pending={isBackPending}
          surface={accentSurface}
          backIcon={config.backIcon}
          backLabel={config.backLabel}
        />
      ) : (
        <PrimaryHeader
          title={
            <AppHeaderTitle
              title={title}
              subtitle={config.subtitle}
              selection={selection}
            />
          }
          actions={config.actions}
          showNotificationBell={config.showNotificationBell}
        />
      )}
    </header>
  )
}
