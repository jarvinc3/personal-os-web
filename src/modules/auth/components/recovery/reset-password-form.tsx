"use client"

import { AuthFormError } from "@/src/modules/auth/components/auth-form-error"
import { AuthPasswordField } from "@/src/modules/auth/components/auth-password-field"
import { AuthSubmitButton } from "@/src/modules/auth/components/auth-submit-button"
import { isAuthFormLocked } from "@/src/modules/auth/lib/auth-form-gate"
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/src/modules/auth/lib/recovery/reset-password-form"
import { FieldGroup } from "@/src/shared/components/ui/field"
import { useHydrated } from "@/src/shared/hooks/use-hydrated"
import { cn } from "@/src/shared/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { useId } from "react"
import { Controller, useForm } from "react-hook-form"

type ResetPasswordFormProps = {
  formId: string
  isPending: boolean
  error: Error | null
  onSubmit: (password: string) => void
}

export function ResetPasswordForm({
  formId,
  isPending,
  error,
  onSubmit,
}: ResetPasswordFormProps) {
  const hydrated = useHydrated()
  const passwordId = useId()
  const confirmPasswordId = useId()
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  })

  const isLocked = isAuthFormLocked({ hydrated, isPending })
  const submitForm = handleSubmit((values) => onSubmit(values.password))

  return (
    <div
      className={cn(
        isPending ? "pointer-events-none opacity-80" : "",
        "flex w-full flex-col gap-4"
      )}
    >
      <form
        id={formId}
        noValidate
        aria-busy={isLocked || undefined}
        onSubmit={(event) => {
          event.preventDefault()
          void submitForm()
        }}
      >
        <FieldGroup className="gap-4">
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <AuthPasswordField
                field={field}
                inputId={passwordId}
                label="Contraseña nueva"
                autoComplete="new-password"
                isLocked={isLocked}
                errorMessage={errors.password?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field }) => (
              <AuthPasswordField
                field={field}
                inputId={confirmPasswordId}
                label="Repite la contraseña"
                autoComplete="new-password"
                isLocked={isLocked}
                errorMessage={errors.confirmPassword?.message}
              />
            )}
          />
        </FieldGroup>
      </form>

      <AuthSubmitButton
        label="Guardar contraseña"
        isBusy={isPending}
        isLocked={isLocked}
        formId={formId}
      />

      {error ? (
        <AuthFormError
          title="No se pudo guardar la contraseña"
          message={error.message}
        />
      ) : null}
    </div>
  )
}
