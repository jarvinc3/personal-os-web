"use client"

import type { RefObject } from "react"
import { useState } from "react"
import type { ControllerRenderProps, FieldPath } from "react-hook-form"

import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { Eye, EyeOff, LockIcon } from "lucide-react"

type StringFieldValues = Record<string, string>

type AuthPasswordFieldProps<TValues extends StringFieldValues> = {
  field: ControllerRenderProps<TValues, FieldPath<TValues>>
  inputId: string
  label: string
  autoComplete: string
  isLocked: boolean
  errorMessage?: string
  placeholder?: string
  inputRef?: RefObject<HTMLInputElement | null>
}

/** Contraseña con su propio botón para mostrarla u ocultarla. */
export function AuthPasswordField<TValues extends StringFieldValues>({
  field,
  inputId,
  label,
  autoComplete,
  isLocked,
  errorMessage,
  placeholder,
  inputRef,
}: AuthPasswordFieldProps<TValues>) {
  const [isRevealed, setIsRevealed] = useState(false)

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
          <LockIcon className="text-muted-foreground" />
        </InputGroupAddon>
        <InputGroupInput
          ref={inputRef}
          id={inputId}
          type={isRevealed ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={field.value}
          onChange={(event) => field.onChange(event.target.value)}
          onBlur={field.onBlur}
          disabled={isLocked}
          aria-invalid={errorMessage ? true : undefined}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={
              isRevealed ? "Ocultar contraseña" : "Mostrar contraseña"
            }
            aria-pressed={isRevealed}
            disabled={isLocked}
            onClick={() => setIsRevealed((current) => !current)}
          >
            {isRevealed ? <EyeOff /> : <Eye />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {errorMessage ? <FieldError>{errorMessage}</FieldError> : null}
    </Field>
  )
}
