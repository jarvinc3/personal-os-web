import {
  reviewSelectLabel,
  TRANSACTION_DIRECTION_LABELS,
  type TransactionDirection,
} from "@/src/modules/intelligence/lib/review/review-labels"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select"
import { ArrowLeftRight } from "lucide-react"

type ReviewTransactionDirectionFieldProps = {
  fieldId: string
  value: string
  onChange: (direction: TransactionDirection) => void
}

export function ReviewTransactionDirectionField({
  fieldId,
  value,
  onChange,
}: ReviewTransactionDirectionFieldProps) {
  return (
    <Field>
      <FieldLabel htmlFor={`direction-${fieldId}`}>
        <ArrowLeftRight className="size-4" aria-hidden="true" /> Dirección
        (opcional)
      </FieldLabel>
      <Select
        value={value}
        onValueChange={(next) => onChange((next ?? "") as TransactionDirection)}
      >
        <SelectTrigger id={`direction-${fieldId}`} className="w-full">
          <ArrowLeftRight className="size-4" aria-hidden="true" />
          <SelectValue placeholder="Sin dirección">
            {(current: string | null) =>
              reviewSelectLabel(
                current,
                TRANSACTION_DIRECTION_LABELS,
                "Sin dirección"
              )
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {(
              Object.entries(TRANSACTION_DIRECTION_LABELS) as [
                TransactionDirection,
                string,
              ][]
            ).map(([direction, label]) => (
              <SelectItem key={direction} value={direction}>
                {label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  )
}
