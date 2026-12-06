import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { SlidersHorizontalIcon } from "lucide-react"

type ReviewFiltersConfidenceFieldsProps = {
  confidenceMin: string
  confidenceMax: string
  error: string | null
  onMinChange: (value: string) => void
  onMaxChange: (value: string) => void
}

export function ReviewFiltersConfidenceFields({
  confidenceMin,
  confidenceMax,
  error,
  onMinChange,
  onMaxChange,
}: ReviewFiltersConfidenceFieldsProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field data-invalid={error ? true : undefined} className="gap-0.5">
        <FieldLabel
          htmlFor="review-confidence-min"
          className="pl-2 text-sm text-muted-foreground"
        >
          Confianza mínima (%)
        </FieldLabel>
        <InputGroup className="h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <SlidersHorizontalIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            id="review-confidence-min"
            type="number"
            min={0}
            max={100}
            step={0.1}
            value={confidenceMin}
            onChange={(event) => onMinChange(event.target.value)}
            aria-invalid={error ? true : undefined}
          />
        </InputGroup>
        {error ? <FieldError>{error}</FieldError> : null}
      </Field>
      <Field data-invalid={error ? true : undefined} className="gap-0.5">
        <FieldLabel
          htmlFor="review-confidence-max"
          className="pl-2 text-sm text-muted-foreground"
        >
          Confianza máxima (%)
        </FieldLabel>
        <InputGroup className="h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <SlidersHorizontalIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            id="review-confidence-max"
            type="number"
            min={0}
            max={100}
            step={0.1}
            value={confidenceMax}
            onChange={(event) => onMaxChange(event.target.value)}
            aria-invalid={error ? true : undefined}
          />
        </InputGroup>
        {error ? <FieldError>{error}</FieldError> : null}
      </Field>
    </div>
  )
}
