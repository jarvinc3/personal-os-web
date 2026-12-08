"use client"

import { AuthPageHeader } from "@/src/modules/auth/components/auth-page-header"
import { ForgotPasswordForm } from "@/src/modules/auth/components/recovery/forgot-password-form"
import { useRequestPasswordReset } from "@/src/modules/auth/hooks/use-password-recovery"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { buttonVariants } from "@/src/shared/components/ui/button"
import { cn } from "@/src/shared/lib/utils"
import { ArrowLeftIcon, MailCheckIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import type { ReactNode } from "react"

export function ForgotPasswordScreen() {
  return <ForgotPasswordScreenBody />
}

function ForgotPasswordScreenBody() {
  const requestMutation = useRequestPasswordReset()
  const [requestedEmail, setRequestedEmail] = useState("")

  if (requestMutation.isSuccess) {
    return (
      <AuthScreenFrame>
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="rounded-full bg-muted p-4">
            <MailCheckIcon className="size-10 text-primary" />
          </div>
          <h1 className="text-2xl font-semibold">Revisa tu correo</h1>
          <p className="text-muted-foreground">
            Si{" "}
            <span className="font-medium text-foreground">
              {requestedEmail || "tu correo"}
            </span>{" "}
            tiene una cuenta, te enviamos un enlace para cambiar la contraseña.
            Revisa también el spam.
          </p>
        </div>

        <BackToLoginLink />
      </AuthScreenFrame>
    )
  }

  return (
    <AuthScreenFrame>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Recupera tu contraseña</h1>
        <p className="text-sm text-muted-foreground">
          Escribe el correo de tu cuenta y te enviamos el enlace para cambiarla.
        </p>
      </div>

      <ForgotPasswordForm
        formId="forgot-password-form"
        isPending={requestMutation.isPending}
        error={requestMutation.error}
        onSubmit={(email) => {
          setRequestedEmail(email)
          requestMutation.mutate(email)
        }}
      />
    </AuthScreenFrame>
  )
}

function AuthScreenFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen flex-col">
      <AuthPageHeader />
      <main className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-6">
        <div className="flex w-full max-w-md flex-col gap-6">{children}</div>
      </main>
    </div>
  )
}

function BackToLoginLink() {
  return (
    <Link
      href={APP_ROUTES.auth.login}
      className={cn(buttonVariants({ variant: "outline" }))}
    >
      <ArrowLeftIcon className="size-4 shrink-0" />
      Volver a iniciar sesión
    </Link>
  )
}
