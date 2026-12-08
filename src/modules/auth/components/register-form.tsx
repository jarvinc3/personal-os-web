"use client"

import { AuthFormError } from "@/src/modules/auth/components/auth-form-error"
import { AuthTextField } from "@/src/modules/auth/components/auth-text-field"
import { RegisterPasswordFields } from "@/src/modules/auth/components/register-password-fields"
import { isAuthFormLocked } from "@/src/modules/auth/lib/auth-form-gate"
import {
  registerFormSchema,
  type RegisterFormValues,
} from "@/src/modules/auth/lib/register-form"
import type { RegisterPayload } from "@/src/modules/auth/types/auth.types"
import { FieldGroup } from "@/src/shared/components/ui/field"
import { useHydrated } from "@/src/shared/hooks/use-hydrated"
import { cn } from "@/src/shared/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { MailIcon, UserIcon } from "lucide-react"
import { useId } from "react"
import { Controller, useForm } from "react-hook-form"

type RegisterFormProps = {
  formId: string
  isPending: boolean
  error: Error | null
  onSubmit: (payload: RegisterPayload) => Promise<void>
}

export function RegisterForm({
  formId,
  isPending,
  error,
  onSubmit,
}: RegisterFormProps) {
  const hydrated = useHydrated()
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  })

  const isLocked = isAuthFormLocked({ hydrated, isPending })
  const fullNameId = useId()
  const emailId = useId()
  const passwordId = useId()
  const confirmPasswordId = useId()

  const submitForm = handleSubmit(async (values) => {
    try {
      await onSubmit({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      })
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
            name="fullName"
            render={({ field }) => (
              <AuthTextField
                field={field}
                inputId={fullNameId}
                label="Nombre completo"
                input={{ autoComplete: "name" }}
                isLocked={isLocked}
                leadingIcon={UserIcon}
                errorMessage={errors.fullName?.message}
              />
            )}
          />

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

          <RegisterPasswordFields
            control={control}
            isLocked={isLocked}
            inputIds={{
              password: passwordId,
              confirmPassword: confirmPasswordId,
            }}
            errorMessages={{
              password: errors.password?.message,
              confirmPassword: errors.confirmPassword?.message,
            }}
          />
        </FieldGroup>
      </form>
      {error ? (
        <AuthFormError title="Error de registro" message={error.message} />
      ) : null}
    </div>
  )
}
