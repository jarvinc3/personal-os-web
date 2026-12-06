import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { SENDER_FILTER_MAX_LENGTH } from "@/src/modules/intelligence/lib/gmail/email-connect"
import { GlobeIcon } from "lucide-react"

type GmailConnectSenderFieldProps = {
  sender: string
  senderError?: string
  pending: boolean
  onChange: (sender: string) => void
  onBlur: () => void
}

export function GmailConnectSenderField({
  sender,
  senderError,
  pending,
  onChange,
  onBlur,
}: GmailConnectSenderFieldProps) {
  return (
    <SummarySection title="Remitente" icon={GlobeIcon}>
      <Field
        data-invalid={senderError ? true : undefined}
        data-disabled={pending ? true : undefined}
        className="gap-0.5"
      >
        <FieldLabel
          htmlFor="gmail-sender-domain"
          className="pl-2 text-sm text-muted-foreground"
        >
          Solo este dominio
        </FieldLabel>
        <InputGroup className="h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <GlobeIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            id="gmail-sender-domain"
            value={sender}
            onChange={(event) => onChange(event.target.value)}
            onBlur={onBlur}
            disabled={pending}
            maxLength={SENDER_FILTER_MAX_LENGTH}
            placeholder="bhd.com.do"
            aria-invalid={senderError ? true : undefined}
          />
        </InputGroup>
        <FieldDescription>
          Limita la importación a ese dominio y sus subdominios. Déjalo vacío
          para importar de todos.
        </FieldDescription>
        {senderError ? <FieldError>{senderError}</FieldError> : null}
      </Field>
    </SummarySection>
  )
}
