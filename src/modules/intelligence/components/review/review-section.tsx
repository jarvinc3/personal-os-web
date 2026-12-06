"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { AiEvidenceSection } from "@/src/modules/intelligence/components/messages/ai-evidence-section"
import { ReviewGroupsSection } from "@/src/modules/intelligence/components/review/groups/review-groups-section"
import { INTELLIGENCE_SHEET_KEYS } from "@/src/modules/intelligence/constants/sheet-keys"
import {
  readReviewView,
  REVIEW_VIEW_QUERY_KEY,
  type ReviewView,
} from "@/src/modules/intelligence/lib/review/review-view"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { withTabQuery } from "@/src/shared/lib/nav/tab-query"
import { Layers3, Mail } from "lucide-react"

const REVIEW_VIEW_OPTIONS: {
  value: ReviewView
  label: string
  icon: typeof Layers3
}[] = [
  { value: "groups", label: "Grupos", icon: Layers3 },
  { value: "messages", label: "Correos", icon: Mail },
]

type ReviewSectionProps = {
  enabled: boolean
  onOpenMessage: (messageId: string) => void
}

/** La pestaña Revisión: grupos por remitente y plantilla, o cola por correo. */
export function ReviewSection({ enabled, onOpenMessage }: ReviewSectionProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const reviewSheet = useSheetParam(INTELLIGENCE_SHEET_KEYS.review)
  const focusSheet = useSheetParam(INTELLIGENCE_SHEET_KEYS.focus)
  // Un enlace con la hoja de un correo abierta sigue mostrando la cola.
  const view: ReviewView =
    reviewSheet.open || focusSheet.open
      ? "messages"
      : readReviewView(searchParams.get(REVIEW_VIEW_QUERY_KEY))

  function changeView(nextView: ReviewView) {
    const url = withTabQuery(
      pathname,
      searchParams.toString(),
      REVIEW_VIEW_QUERY_KEY,
      nextView
    )
    if (url) {
      router.replace(url, { scroll: false })
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="px-1 text-sm leading-relaxed text-muted-foreground">
        Aquí están los correos que la IA no pudo resolver con confianza.
        Confirma la propuesta si es correcta o corrígela con las etiquetas; los
        correos de muestra (HOLDOUT) no entran en los lotes.
      </p>
      <ToggleGroup
        value={[view]}
        onValueChange={(next) => {
          if (next.length > 0) {
            changeView(next[0])
          }
        }}
        variant="outline"
        size="sm"
        aria-label="Vista de revisión"
        className="w-full"
      >
        {REVIEW_VIEW_OPTIONS.map((option) => {
          const OptionIcon = option.icon
          return (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              className="h-11 flex-1 rounded-full text-base"
            >
              <OptionIcon />
              {option.label}
            </ToggleGroupItem>
          )
        })}
      </ToggleGroup>
      {view === "groups" ? (
        <ReviewGroupsSection enabled={enabled} onOpenMessage={onOpenMessage} />
      ) : (
        <AiEvidenceSection
          enabled={enabled}
          view="review"
          onOpenMessage={onOpenMessage}
        />
      )}
    </div>
  )
}
