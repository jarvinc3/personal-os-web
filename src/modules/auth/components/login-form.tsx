"use client"

import { AuthFormError } from "@/src/modules/auth/components/auth-form-error"
import { AuthPasswordField } from "@/src/modules/auth/components/auth-password-field"
import { AuthTextField } from "@/src/modules/auth/components/auth-text-field"
import { isAuthFormLocked } from "@/src/modules/auth/lib/auth-form-gate"
import {
  loginFormSchema,
  type LoginFormValues,
} from "@/src/modules/auth/lib/login-form"
import type { LoginPayload } from "@/src/modules/auth/types/auth.types"
import { FieldGroup } from "@/src/shared/components/ui/field"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useHydrated } from "@/src/shared/hooks/use-hydrated"
import { cn } from "@/src/shared/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { KeyRoundIcon, MailIcon } from "lucide-react"
import Link from "next/link"
import { useId, useRef } from "react"
import { Controller, useForm } from "react-hook-form"

type LoginFormProps = {
  formId: string
  isPending: boolean
  error: Error | null
  onSubmit: (payload: LoginPayload) => Promise<void>
}

export function LoginForm({
  formId,
  isPending,
  error,
  onSubmit,
}: LoginFormProps) {
  const hydrated = useHydrated()
  const passwordInputRef = useRef<HTMLInputElement>(null)
  const emailId = useId()
  const passwordId = useId()
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
  })

  const isLocked = isAuthFormLocked({ hydrated, isPending })

  const submitForm = handleSubmit(async (values) => {
    try {
      await onSubmit(values)
    } catch {
      // Error shown via mutation error prop
    }
  })

  return (
    <div
      className={cn(
        isPending ? "pointer-events-none opacity-80" : "",
        "w-full md:max-w-sm"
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
                  placeholder: "example@example.com",
                }}
                isLocked={isLocked}
                leadingIcon={MailIcon}
                errorMessage={errors.email?.message}
                onEnter={() => passwordInputRef.current?.focus()}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <AuthPasswordField
                field={field}
                inputId={passwordId}
                label="Contraseña"
                autoComplete="current-password"
                placeholder="********"
                isLocked={isLocked}
                errorMessage={errors.password?.message}
                inputRef={passwordInputRef}
              />
            )}
          />
        </FieldGroup>
      </form>

      <Link
        href={APP_ROUTES.auth.forgotPassword}
        className="mt-2 flex items-center justify-end gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <KeyRoundIcon className="size-3.5 shrink-0" aria-hidden />
        ¿Olvidaste tu contraseña?
      </Link>

      {error ? (
        <AuthFormError title="Error de autenticación" message={error.message} />
      ) : null}
    </div>
  )
}
