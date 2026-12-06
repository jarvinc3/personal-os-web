import type { ReviewQueueFilters } from "@/src/modules/intelligence/lib/review/review-queue-filters"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { MailIcon } from "lucide-react"

type ReviewFiltersMailSectionProps = {
  draft: ReviewQueueFilters
  onPatch: (patch: Partial<ReviewQueueFilters>) => void
}

export function ReviewFiltersMailSection({
  draft,
  onPatch,
}: ReviewFiltersMailSectionProps) {
  return (
    <SummarySection title="Correo" icon={MailIcon}>
      <Field className="gap-0.5">
        <FieldLabel
          htmlFor="review-sender"
          className="pl-2 text-sm text-muted-foreground"
        >
          Remitente
        </FieldLabel>
        <InputGroup className="h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <MailIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            id="review-sender"
            autoComplete="off"
            value={draft.sender}
            onChange={(event) => onPatch({ sender: event.target.value })}
          />
        </InputGroup>
      </Field>
      <Field className="gap-0.5">
        <FieldLabel
          htmlFor="review-subject"
          className="pl-2 text-sm text-muted-foreground"
        >
          Asunto
        </FieldLabel>
        <InputGroup className="h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <MailIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            id="review-subject"
            autoComplete="off"
            value={draft.subject}
            onChange={(event) => onPatch({ subject: event.target.value })}
          />
        </InputGroup>
      </Field>
    </SummarySection>
  )
}
