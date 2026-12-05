"use client"

import { SparklesIcon, XIcon } from "lucide-react"
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react"

import { formatFinanceMoney } from "@/src/modules/finance"
import { viewSuggestionText } from "@/src/modules/intelligence/lib/suggestions/view-suggestion-label"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"
import { cn } from "@/src/shared/lib/utils"

const FADE_SIZE = "1rem"

function maskForEdges(left: boolean, right: boolean): string | undefined {
  if (left && right) {
    return `linear-gradient(to right, transparent, black ${FADE_SIZE}, black calc(100% - ${FADE_SIZE}), transparent)`
  }
  if (left) {
    return `linear-gradient(to right, transparent, black ${FADE_SIZE})`
  }
  if (right) {
    return `linear-gradient(to right, black calc(100% - ${FADE_SIZE}), transparent)`
  }
  return undefined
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

  const maskImage = useMemo(
    () => maskForEdges(edges.left, edges.right),
    [edges.left, edges.right]
  )
  const maskStyle: CSSProperties | undefined = maskImage
    ? { maskImage, WebkitMaskImage: maskImage }
    : undefined

  if (suggestions.length === 0) {
    return null
  }

  return (
    <div
      className="flex w-full min-w-0 items-center gap-1"
      role="group"
      aria-label="Sugerencias del agente"
    >
      <div
        ref={scrollRef}
        className={cn(
          "scrollbar-hide flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto overscroll-x-contain py-0.5",
          variant === "overlay" && "px-1"
        )}
        style={maskStyle}
      >
        {suggestions.map((suggestion) => {
          const selected = suggestion.id === selectedId
          const label = viewSuggestionText(suggestion, (limit, currency) =>
            formatFinanceMoney(limit, {
              currency,
              showCents: false,
              compactNumbers: false,
              locale,
            })
          )
          return (
            <div
              key={suggestion.id}
              data-suggestion-id={suggestion.id}
              className={cn(
                "flex shrink-0 items-center rounded-full border border-success/30 bg-success/10 text-success shadow-sm",
                selected && "ring-2 ring-success/40"
              )}
            >
              <button
                type="button"
                onClick={() => onSelect(suggestion)}
                className="flex min-h-8 max-w-[17rem] min-w-0 items-center gap-1.5 rounded-l-full py-1.5 pr-1.5 pl-2.5 text-xs font-semibold transition-colors hover:bg-success/15 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <SparklesIcon className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{label}</span>
              </button>
              {onRequestDismiss ? (
                <button
                  type="button"
                  aria-label={`Descartar ${label}`}
                  onClick={() => onRequestDismiss(suggestion)}
                  className="mr-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-background/60 text-success transition-colors hover:bg-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <XIcon className="size-3" aria-hidden />
                </button>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
