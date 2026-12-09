"use client"

import { BrainCircuitIcon } from "lucide-react"
import { Controller, useWatch, type Control } from "react-hook-form"

import {
  MAX_MEMORY_CHARS,
  agentMemoryLengthLabel,
  type AgentMemoryFormValues,
} from "@/src/modules/intelligence/lib/memories/agent-memory-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "@/src/shared/components/ui/input-group"

type AgentMemoryEditFieldProps = {
  control: Control<AgentMemoryFormValues>
  errorMessage?: string
  disabled: boolean
}

export function AgentMemoryEditField({
  control,
  errorMessage,
  disabled,
}: AgentMemoryEditFieldProps) {
  const draft = useWatch({ control, name: "content" })

  return (
    <SummarySection title="Lo que el agente recuerda" icon={BrainCircuitIcon}>
      <Controller
        control={control}
        name="content"
        render={({ field }) => (
          <Field
            data-invalid={errorMessage ? true : undefined}
            className="gap-1"
          >
            <FieldLabel className="text-sm text-muted-foreground">
              Dato
            </FieldLabel>
            <InputGroup className="min-h-20 items-start">
              <InputGroupAddon align="inline-start" className="pt-2.5">
                <BrainCircuitIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupTextarea
                aria-label="Dato que el agente recuerda"
                aria-invalid={errorMessage ? true : undefined}
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                rows={3}
                maxLength={MAX_MEMORY_CHARS}
                disabled={disabled}
              />
            </InputGroup>
            {errorMessage ? <FieldError>{errorMessage}</FieldError> : null}
            <p className="text-right text-xs text-muted-foreground">
              {agentMemoryLengthLabel(draft.length)}
            </p>
          </Field>
        )}
      />
    </SummarySection>
  )
}
