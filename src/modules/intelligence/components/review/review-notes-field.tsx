import type { UseFormReturn } from "react-hook-form"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import { Textarea } from "@/src/shared/components/ui/textarea"
import { NotebookText } from "lucide-react"
import type { ReviewFormValues } from "@/src/modules/intelligence/lib/review/review-labels"

type ReviewNotesFieldProps = {
  fieldId: string
  form: UseFormReturn<ReviewFormValues>
}

export function ReviewNotesField({ fieldId, form }: ReviewNotesFieldProps) {
  const error = form.formState.errors.notes?.message

  return (
    <Field>
      <FieldLabel htmlFor={`notes-${fieldId}`}>
        <NotebookText data-icon="inline-start" className="size-4" /> Nota o
        motivo del rechazo
      </FieldLabel>
      <Textarea
        id={`notes-${fieldId}`}
        {...form.register("notes")}
        placeholder="Obligatoria para Otro o al rechazar"
      />
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}
