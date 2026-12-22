"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useIsPresent, useReducedMotion } from "framer-motion"

import { SuggestionDiscardDialog } from "@/src/modules/intelligence/components/suggestions/suggestion-discard-dialog"
import { ViewSuggestionsRow } from "@/src/modules/intelligence/components/suggestions/view-suggestions-row"
import {
  useDismissViewSuggestion,
  useViewSuggestions,
} from "@/src/modules/intelligence/hooks/use-view-suggestions"
import { agentContextViewLabel } from "@/src/modules/intelligence/lib/agent/agent-chat-context"
import type { ViewSuggestionScope } from "@/src/modules/intelligence/lib/suggestions/view-suggestions"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { cn } from "@/src/shared/lib/utils"

type BarPlacement = "above-tab-bar" | "bottom"

const FLOATING_PLACEMENT_CLASS: Record<BarPlacement, string> = {
  "above-tab-bar":
    "fixed inset-x-0 bottom-[calc(3.5rem+max(0.75rem,env(safe-area-inset-bottom)))]",
  bottom: "fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))]",
}

const DESKTOP_FOOTER_CLASS =
  "md:static md:z-auto md:shrink-0 md:border-t md:border-border/60 md:bg-background md:px-6 md:py-2"

const EASE = [0.22, 1, 0.36, 1] as const
const FADE_DURATION = 0.2

function placementOf(aboveTabBar: boolean): BarPlacement {
  return aboveTabBar ? "above-tab-bar" : "bottom"
}

function placementClassName(placement: BarPlacement): string {
  return cn(
    "pointer-events-none z-40 px-2",
    DESKTOP_FOOTER_CLASS,
    FLOATING_PLACEMENT_CLASS[placement]
  )
}

/**
 * Fila fuera del overlay: en móvil flota sobre el tab bar o el borde inferior,
 * y en escritorio vive en un pie del shell que no tapa el contenido. Cada badge
 * lleva su X y el descarte persistente con confirmación; ya no hay una X de
 * sesión que oculte la fila entera.
 */
export function ViewSuggestionsBar({
  scope,
  aboveTabBar = false,
  onSelect,
}: {
  scope: ViewSuggestionScope
  aboveTabBar?: boolean
  onSelect: (suggestion: ViewSuggestion) => void
}) {
  const locale = useFormatLocale()
  const suggestionsQuery = useViewSuggestions(scope, true)
  const dismissSuggestion = useDismissViewSuggestion()
  const [dismissTarget, setDismissTarget] = useState<ViewSuggestion | null>(
    null
  )
  const containerRef = useRef<HTMLDivElement>(null)
  const isPresent = useIsPresent()
  const reduceMotion = useReducedMotion() === true
  const suggestions = suggestionsQuery.data?.suggestions ?? []
  const viewLabel = agentContextViewLabel({
    route: scope.route,
    ...(scope.sheet ? { sheet: scope.sheet } : {}),
    ...(scope.view ? { view: scope.view } : {}),
  })
  const placement = placementOf(aboveTabBar)

  useEffect(() => {
    const element = containerRef.current
    if (!element || !isPresent || suggestions.length === 0) {
      document.documentElement.style.removeProperty("--view-suggestions-offset")
      return
    }
    const updateOffset = () => {
      document.documentElement.style.setProperty(
        "--view-suggestions-offset",
        `${element.offsetHeight + 8}px`
      )
    }
    updateOffset()
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(updateOffset)
    observer?.observe(element)
    return () => {
      observer?.disconnect()
      document.documentElement.style.removeProperty("--view-suggestions-offset")
    }
  }, [suggestions.length, isPresent])

  if (suggestions.length === 0) {
    return null
  }

  const confirmDismiss = () => {
    if (!dismissTarget) {
      return
    }
    dismissSuggestion.mutate(dismissTarget.id, {
      onSuccess: () => setDismissTarget(null),
    })
  }

  return (
    <>
      <motion.div
        ref={containerRef}
        data-slot="view-suggestions-bar"
        data-placement={placement}
        className={placementClassName(placement)}
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
        transition={{
          duration: reduceMotion ? 0 : FADE_DURATION,
          ease: EASE,
        }}
      >
        <div className="pointer-events-auto mx-auto w-full max-w-3xl">
          <ViewSuggestionsRow
            suggestions={suggestions}
            variant="bar"
            locale={locale}
            onSelect={onSelect}
            onRequestDismiss={setDismissTarget}
          />
        </div>
      </motion.div>
      <SuggestionDiscardDialog
        suggestion={dismissTarget}
        viewLabel={viewLabel}
        pending={dismissSuggestion.isPending}
        onCancel={() => setDismissTarget(null)}
        onConfirm={confirmDismiss}
      />
    </>
  )
}
