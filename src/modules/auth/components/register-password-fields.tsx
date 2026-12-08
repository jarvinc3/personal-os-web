"use client"

import type { Control } from "react-hook-form"
import { Controller } from "react-hook-form"

import { AuthPasswordField } from "@/src/modules/auth/components/auth-password-field"
import type { RegisterFormValues } from "@/src/modules/auth/lib/register-form"

type RegisterPasswordFieldsProps = {
  control: Control<RegisterFormValues>
  isLocked: boolean
  inputIds: { password: string; confirmPassword: string }
  errorMessages: { password?: string; confirmPassword?: string }
}

/** Las dos contraseñas del alta: la nueva y su confirmación. */
export function RegisterPasswordFields({
  control,
  isLocked,
  inputIds,
  errorMessages,
}: RegisterPasswordFieldsProps) {
  return (
    <>
      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <AuthPasswordField
            field={field}
            inputId={inputIds.password}
            label="Contraseña"
            autoComplete="new-password"
            isLocked={isLocked}
            errorMessage={errorMessages.password}
          />
        )}
      />

      <Controller
        control={control}
        name="confirmPassword"
        render={({ field }) => (
          <AuthPasswordField
            field={field}
            inputId={inputIds.confirmPassword}
            label="Confirmar contraseña"
            autoComplete="new-password"
            isLocked={isLocked}
            errorMessage={errorMessages.confirmPassword}
          />
        )}
      />
    </>
  )
}
