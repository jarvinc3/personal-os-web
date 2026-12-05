"use client"

import { useEffect, useRef, useState } from "react"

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

/**
 * Fila fuera del overlay, encima del tab bar. Cada badge lleva su X y el
 * descarte persistente con confirmación; ya no hay una X de sesión que oculte
 * la fila entera.
 */
export function ViewSuggestionsBar({
  scope,
  onSelect,
}: {
  scope: ViewSuggestionScope
  onSelect: (suggestion: ViewSuggestion) => void
}) {
  const locale = useFormatLocale()
  const suggestionsQuery = useViewSuggestions(scope, true)
  const dismissSuggestion = useDismissViewSuggestion()
  const [dismissTarget, setDismissTarget] = useState<ViewSuggestion | null>(
    null
  )
  const containerRef = useRef<HTMLDivElement>(null)
  const suggestions = suggestionsQuery.data?.suggestions ?? []
  const viewLabel = agentContextViewLabel({
    route: scope.route,
    ...(scope.sheet ? { sheet: scope.sheet } : {}),
    ...(scope.view ? { view: scope.view } : {}),
  })

  useEffect(() => {
    const element = containerRef.current
    if (!element || suggestions.length === 0) {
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
  }, [suggestions.length])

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
      <div
        ref={containerRef}
        className="pointer-events-none fixed inset-x-0 bottom-[calc(3.5rem+max(0.75rem,env(safe-area-inset-bottom)))] z-40 px-2"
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
      </div>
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
