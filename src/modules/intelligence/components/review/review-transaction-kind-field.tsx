import {
  reviewSelectLabel,
  TRANSACTION_KIND_LABELS,
  type TransactionKind,
} from "@/src/modules/intelligence/lib/review/review-labels"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select"
import { ReceiptText } from "lucide-react"

type ReviewTransactionKindFieldProps = {
  fieldId: string
  value: string
  error?: string
  onChange: (kind: TransactionKind) => void
}

export function ReviewTransactionKindField({
  fieldId,
  value,
  error,
  onChange,
}: ReviewTransactionKindFieldProps) {
  return (
    <Field>
      <FieldLabel htmlFor={`kind-${fieldId}`}>
        <ReceiptText className="size-4" aria-hidden="true" /> Tipo de
        transacción
      </FieldLabel>
      <Select
        value={value}
        onValueChange={(next) => onChange((next ?? "") as TransactionKind)}
      >
        <SelectTrigger id={`kind-${fieldId}`} className="w-full">
          <ReceiptText className="size-4" aria-hidden="true" />
          <SelectValue placeholder="Elige un tipo">
            {(current: string | null) =>
              reviewSelectLabel(
                current,
                TRANSACTION_KIND_LABELS,
                "Elige un tipo"
              )
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {(
              Object.entries(TRANSACTION_KIND_LABELS) as [
                TransactionKind,
                string,
              ][]
            ).map(([kind, label]) => (
              <SelectItem key={kind} value={kind}>
                {label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}
