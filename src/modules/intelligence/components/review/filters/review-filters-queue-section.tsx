import { CheckIcon, Layers3Icon, InboxIcon } from "lucide-react"

import type { ReviewQueueFilters } from "@/src/modules/intelligence/lib/review/review-queue-filters"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"

import {
  REVIEW_ORDER_OPTIONS,
  REVIEW_PARTITION_OPTIONS,
  REVIEW_STATUS_OPTIONS,
} from "./review-filter-options"

type ReviewFiltersQueueSectionProps = {
  tab: ReviewQueueFilters["tab"]
  draft: ReviewQueueFilters
  onPatch: (patch: Partial<ReviewQueueFilters>) => void
}

export function ReviewFiltersQueueSection({
  tab,
  draft,
  onPatch,
}: ReviewFiltersQueueSectionProps) {
  return (
    <SummarySection title="Cola" icon={InboxIcon}>
      {tab === "reviewed" ? (
        <Field className="flex flex-col gap-1">
          <FieldLabel
            htmlFor="review-status-select"
            className="text-sm text-muted-foreground"
          >
            Estado
          </FieldLabel>
          <Select
            value={draft.status}
            onValueChange={(next) =>
              onPatch({
                status: (next ?? "") as ReviewQueueFilters["status"],
              })
            }
            items={REVIEW_STATUS_OPTIONS}
            modal={false}
          >
            <SelectTrigger
              id="review-status-select"
              icon={CheckIcon}
              className="w-full max-w-full cursor-pointer"
            >
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} side="bottom">
              <SelectGroup>
                <SelectLabel>Estado</SelectLabel>
                {REVIEW_STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      ) : null}
      <Field className="flex flex-col gap-1">
        <FieldLabel
          htmlFor="review-partition-select"
          className="text-sm text-muted-foreground"
        >
          Conjunto
        </FieldLabel>
        <Select
          value={draft.partition}
          onValueChange={(next) =>
            onPatch({
              partition: (next ?? "") as ReviewQueueFilters["partition"],
            })
          }
          items={REVIEW_PARTITION_OPTIONS}
          modal={false}
        >
          <SelectTrigger
            id="review-partition-select"
            icon={Layers3Icon}
            className="w-full max-w-full cursor-pointer"
          >
            <SelectValue placeholder="Conjunto" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} side="bottom">
            <SelectGroup>
              <SelectLabel>Conjunto</SelectLabel>
              {REVIEW_PARTITION_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <Field className="gap-1">
        <FieldLabel>Orden</FieldLabel>
        <ToggleGroup
          value={[draft.order]}
          onValueChange={(next) => {
            if (next.length > 0) {
              onPatch({ order: next[0] })
            }
          }}
          variant="outline"
          size="sm"
          orientation="vertical"
          aria-label="Orden"
          className="w-full flex-col items-stretch"
        >
          {REVIEW_ORDER_OPTIONS.map((option) => {
            const OptionIcon = option.icon
            return (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className="h-11 w-full flex-none justify-start rounded-full text-base"
              >
                <OptionIcon />
                {option.label}
              </ToggleGroupItem>
            )
          })}
        </ToggleGroup>
      </Field>
    </SummarySection>
  )
}
