"use client"

import { AuthFormError } from "@/src/modules/auth/components/auth-form-error"
import { AuthSubmitButton } from "@/src/modules/auth/components/auth-submit-button"
import { AuthTextField } from "@/src/modules/auth/components/auth-text-field"
import { isAuthFormLocked } from "@/src/modules/auth/lib/auth-form-gate"
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/src/modules/auth/lib/recovery/forgot-password-form"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { FieldGroup } from "@/src/shared/components/ui/field"
import { useHydrated } from "@/src/shared/hooks/use-hydrated"
import { cn } from "@/src/shared/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeftIcon, MailIcon } from "lucide-react"
import Link from "next/link"
import { useId } from "react"
import { Controller, useForm } from "react-hook-form"

type ForgotPasswordFormProps = {
  formId: string
  isPending: boolean
  error: Error | null
  onSubmit: (email: string) => void
}

export function ForgotPasswordForm({
  formId,
  isPending,
  error,
  onSubmit,
}: ForgotPasswordFormProps) {
  const hydrated = useHydrated()
  const emailId = useId()
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  })

  const isLocked = isAuthFormLocked({ hydrated, isPending })
  const submitForm = handleSubmit((values) => onSubmit(values.email))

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
            name="email"
            render={({ field }) => (
              <AuthTextField
                field={field}
                inputId={emailId}
                label="Correo electrónico"
                input={{
                  type: "email",
                  autoComplete: "email",
                  placeholder: "tu@email.com",
                }}
                isLocked={isLocked}
                leadingIcon={MailIcon}
                errorMessage={errors.email?.message}
              />
            )}
          />
        </FieldGroup>
      </form>

      <AuthSubmitButton
        label="Enviar enlace"
        isBusy={isPending}
        isLocked={isLocked}
        formId={formId}
      />

      {error ? (
        <AuthFormError
          title="No se pudo enviar el correo"
          message={error.message}
        />
      ) : null}

      <Link
        href={APP_ROUTES.auth.login}
        className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-3.5 shrink-0" aria-hidden />
        Volver a iniciar sesión
      </Link>
    </div>
  )
}
