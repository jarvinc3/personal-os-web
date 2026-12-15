"use client"

import { SparklesIcon, XIcon } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"

import { formatFinanceMoney, Money } from "@/src/modules/finance"
import { viewSuggestionText } from "@/src/modules/intelligence/lib/suggestions/view-suggestion-label"
import type { ReactNode } from "react"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"
import { cn } from "@/src/shared/lib/utils"

type SuggestionChipProps = {
  suggestion: ViewSuggestion
  selected: boolean
  locale: string
  onSelect: (suggestion: ViewSuggestion) => void
  onRequestDismiss?: (suggestion: ViewSuggestion) => void
}

function SuggestionChip({
  suggestion,
  selected,
  locale,
  onSelect,
  onRequestDismiss,
}: SuggestionChipProps) {
  const labelText = viewSuggestionText(suggestion, (limit, currency) =>
    formatFinanceMoney(limit, {
      currency,
      showCents: false,
      compactNumbers: false,
      locale,
    })
  )
  const label: ReactNode =
    suggestion.badge?.kind === "budget_limit" ? (
      <>
        Tope{" "}
        <Money
          value={suggestion.badge.limit}
          display={{
            currency: suggestion.badge.currency,
            showCents: false,
            compactNumbers: false,
            locale,
          }}
        />
      </>
    ) : (
      labelText
    )

  return (
    <div
      data-suggestion-id={suggestion.id}
      className={cn(
        "relative flex shrink-0 items-center rounded-full border border-success/30 text-success shadow-lg backdrop-blur-lg",
        selected && "ring-2 ring-success/40"
      )}
    >
      <span
        aria-hidden
        className="absolute inset-0 rounded-full bg-background/70"
      />
      <span
        aria-hidden
        className="absolute inset-0 rounded-full bg-success/15"
      />
      <button
        type="button"
        onClick={() => onSelect(suggestion)}
        className="relative flex min-h-8 max-w-[17rem] min-w-0 items-center gap-1.5 rounded-l-full py-1.5 pr-1.5 pl-2.5 text-xs font-semibold transition-colors hover:bg-success/15 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <SparklesIcon className="size-3.5 shrink-0" aria-hidden />
        <span className="truncate">{label}</span>
      </button>
      {onRequestDismiss ? (
        <button
          type="button"
          aria-label={`Descartar ${labelText}`}
          onClick={() => onRequestDismiss(suggestion)}
          className="relative mr-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-background/60 text-success transition-colors hover:bg-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <XIcon className="size-3" aria-hidden />
        </button>
      ) : null}
    </div>
  )
}

type ViewSuggestionsRowProps = {
  suggestions: readonly ViewSuggestion[]
  variant: "bar" | "overlay"
  locale: string
  selectedId?: string | null
  onSelect: (suggestion: ViewSuggestion) => void
  onRequestDismiss?: (suggestion: ViewSuggestion) => void
}

export function ViewSuggestionsRow({
  suggestions,
  variant,
  locale,
  selectedId,
  onSelect,
  onRequestDismiss,
}: ViewSuggestionsRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ left: false, right: false })

  const updateEdges = useCallback(() => {
    const element = scrollRef.current
    if (!element) {
      return
    }
    setEdges({
      left: element.scrollLeft > 1,
      right: element.scrollLeft + element.clientWidth < element.scrollWidth - 1,
    })
  }, [])

  useEffect(() => {
    const element = scrollRef.current
    if (!element) {
      return
    }
    updateEdges()
    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(updateEdges)
    resizeObserver?.observe(element)
    element.addEventListener("scroll", updateEdges, { passive: true })
    return () => {
      resizeObserver?.disconnect()
      element.removeEventListener("scroll", updateEdges)
    }
  }, [suggestions, updateEdges])

  useEffect(() => {
    if (!selectedId) {
      return
    }
    const element = scrollRef.current?.querySelector<HTMLElement>(
      `[data-suggestion-id="${selectedId}"]`
    )
    element?.scrollIntoView({ block: "nearest", inline: "center" })
  }, [selectedId])

  if (suggestions.length === 0) {
    return null
  }

  return (
    <div
      className="flex w-full min-w-0 items-center gap-1"
      role="group"
      aria-label="Sugerencias del agente"
    >
      <div className="relative min-w-0 flex-1">
        <div
          ref={scrollRef}
          className={cn(
            "scrollbar-hide flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto overscroll-x-contain py-0.5",
            variant === "overlay" && "px-1"
          )}
        >
          {suggestions.map((suggestion) => (
            <SuggestionChip
              key={suggestion.id}
              suggestion={suggestion}
              selected={suggestion.id === selectedId}
              locale={locale}
              onSelect={onSelect}
              onRequestDismiss={onRequestDismiss}
            />
          ))}
        </div>
        {edges.left ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-background to-transparent"
          />
        ) : null}
        {edges.right ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-background to-transparent"
          />
        ) : null}
      </div>
    </div>
  )
}
