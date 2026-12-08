"use client"

import type { ControllerRenderProps, FieldPath } from "react-hook-form"

import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import type { LucideIcon } from "lucide-react"

type StringFieldValues = Record<string, string>

type AuthTextFieldInput = {
  autoComplete: string
  type?: string
  placeholder?: string
}

type AuthTextFieldProps<TValues extends StringFieldValues> = {
  field: ControllerRenderProps<TValues, FieldPath<TValues>>
  inputId: string
  label: string
  input: AuthTextFieldInput
  isLocked: boolean
  leadingIcon: LucideIcon
  errorMessage?: string
  onEnter?: () => void
}

/** Campo de texto del ingreso y del alta: etiqueta, icono, dato y error. */
export function AuthTextField<TValues extends StringFieldValues>({
  field,
  inputId,
  label,
  input,
  isLocked,
  leadingIcon: LeadingIcon,
  errorMessage,
  onEnter,
}: AuthTextFieldProps<TValues>) {
  return (
    <Field
      data-invalid={errorMessage ? true : undefined}
      data-disabled={isLocked ? true : undefined}
      className="gap-0.5"
    >
      <FieldLabel
        htmlFor={inputId}
        className="pl-2 text-sm text-muted-foreground"
      >
        {label}
      </FieldLabel>
      <InputGroup className="h-10 overflow-hidden px-1">
        <InputGroupAddon align="inline-start">
          <LeadingIcon className="text-muted-foreground" />
        </InputGroupAddon>
        <InputGroupInput
          id={inputId}
          type={input.type}
          autoComplete={input.autoComplete}
          placeholder={input.placeholder}
          value={field.value}
          onChange={(event) => field.onChange(event.target.value)}
          onBlur={field.onBlur}
          onKeyDown={
            onEnter
              ? (event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                    onEnter()
                  }
                }
              : undefined
          }
          disabled={isLocked}
          aria-invalid={errorMessage ? true : undefined}
        />
      </InputGroup>
      {errorMessage ? <FieldError>{errorMessage}</FieldError> : null}
    </Field>
  )
}
