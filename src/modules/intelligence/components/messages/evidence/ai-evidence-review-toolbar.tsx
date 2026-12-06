import type { ReviewQueueTab } from "@/src/modules/intelligence/lib/review/review-queue-filters"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"
import { CheckCircle2, Inbox, ListFilter, Settings2 } from "lucide-react"

export const REVIEW_TAB_OPTIONS: {
  value: ReviewQueueTab
  label: string
  icon: typeof Inbox
}[] = [
  { value: "pending", label: "Pendientes", icon: Inbox },
  { value: "reviewed", label: "Revisados", icon: CheckCircle2 },
]

type ReviewQueueToolbarProps = {
  tab: ReviewQueueTab
  activeFilterCount: number
  onTabChange: (tab: ReviewQueueTab) => void
  onOpenFilters: () => void
  onOpenSettings: () => void
}

export function ReviewQueueToolbar({
  tab,
  activeFilterCount,
  onTabChange,
  onOpenFilters,
  onOpenSettings,
}: ReviewQueueToolbarProps) {
  return (
    <>
      <ToggleGroup
        value={[tab]}
        onValueChange={(next) => {
          if (next.length > 0) {
            onTabChange(next[0])
          }
        }}
        variant="outline"
        size="sm"
        aria-label="Correos pendientes o revisados"
        className="w-full"
      >
        {REVIEW_TAB_OPTIONS.map((option) => {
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

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenFilters}
        >
          <ListFilter data-icon="inline-start" /> Filtros
          {activeFilterCount ? (
            <Badge variant="secondary">{activeFilterCount}</Badge>
          ) : null}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenSettings}
        >
          <Settings2 data-icon="inline-start" /> Ajustes
        </Button>
      </div>
    </>
  )
}
