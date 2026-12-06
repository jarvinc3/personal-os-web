import type { ReviewQueueFilters } from "@/src/modules/intelligence/lib/review/review-queue-filters"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldMedia,
  activeRowStyle,
} from "@/src/shared/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select"
import { Switch } from "@/src/shared/components/ui/switch"
import { SETTINGS_REGISTRY } from "@/src/modules/settings"
import { CircleHelpIcon, Layers3Icon, TagsIcon } from "lucide-react"

import {
  REVIEW_ROUTE_OPTIONS,
  REVIEW_SEMANTIC_TYPE_OPTIONS,
} from "./review-filter-options"
import { ReviewFiltersConfidenceFields } from "./review-filters-confidence-fields"

type ReviewFiltersClassificationSectionProps = {
  draft: ReviewQueueFilters
  onPatch: (patch: Partial<ReviewQueueFilters>) => void
  confidenceMin: string
  confidenceMax: string
  confidenceError: string | null
  onConfidenceMinChange: (value: string) => void
  onConfidenceMaxChange: (value: string) => void
}

export function ReviewFiltersClassificationSection({
  draft,
  onPatch,
  confidenceMin,
  confidenceMax,
  confidenceError,
  onConfidenceMinChange,
  onConfidenceMaxChange,
}: ReviewFiltersClassificationSectionProps) {
  return (
    <SummarySection title="Clasificación" icon={TagsIcon}>
      <Field className="flex flex-col gap-1">
        <FieldLabel
          htmlFor="review-semantic-select"
          className="text-sm text-muted-foreground"
        >
          Tipo semántico
        </FieldLabel>
        <Select
          value={draft.semanticType}
          onValueChange={(next) =>
            onPatch({
              semanticType: (next ?? "") as ReviewQueueFilters["semanticType"],
            })
          }
          items={REVIEW_SEMANTIC_TYPE_OPTIONS}
          modal={false}
        >
          <SelectTrigger
            id="review-semantic-select"
            icon={TagsIcon}
            className="w-full max-w-full cursor-pointer"
          >
            <SelectValue placeholder="Tipo semántico" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} side="bottom">
            <SelectGroup>
              <SelectLabel>Tipo semántico</SelectLabel>
              {REVIEW_SEMANTIC_TYPE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <Field className="flex flex-col gap-1">
        <FieldLabel
          htmlFor="review-route-select"
          className="text-sm text-muted-foreground"
        >
          Dominio
        </FieldLabel>
        <Select
          value={draft.route}
          onValueChange={(next) =>
            onPatch({
              route: (next ?? "") as ReviewQueueFilters["route"],
            })
          }
          items={REVIEW_ROUTE_OPTIONS}
          modal={false}
        >
          <SelectTrigger
            id="review-route-select"
            icon={Layers3Icon}
            className="w-full max-w-full cursor-pointer"
          >
            <SelectValue placeholder="Dominio" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} side="bottom">
            <SelectGroup>
              <SelectLabel>Dominio</SelectLabel>
              {REVIEW_ROUTE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <ReviewFiltersConfidenceFields
        confidenceMin={confidenceMin}
        confidenceMax={confidenceMax}
        error={confidenceError}
        onMinChange={onConfidenceMinChange}
        onMaxChange={onConfidenceMaxChange}
      />
      <Field
        variant="card"
        orientation="horizontal"
        style={activeRowStyle(SETTINGS_REGISTRY.ai.accent, draft.uncertain)}
      >
        <FieldMedia icon={CircleHelpIcon} />
        <FieldContent>
          <FieldLabel htmlFor="review-uncertain">Solo inciertos</FieldLabel>
          <FieldDescription className="text-xs">
            Muestra correos con baja confianza o sin predicción.
          </FieldDescription>
        </FieldContent>
        <Switch
          id="review-uncertain"
          checked={draft.uncertain}
          onCheckedChange={(uncertain) => onPatch({ uncertain })}
        />
      </Field>
    </SummarySection>
  )
}
