"use client"

import { AuthPageHeader } from "@/src/modules/auth/components/auth-page-header"
import { ResetPasswordForm } from "@/src/modules/auth/components/recovery/reset-password-form"
import {
  useRecoverySession,
  useResetPassword,
} from "@/src/modules/auth/hooks/use-password-recovery"
import { resolveResetLinkState } from "@/src/modules/auth/lib/recovery/password-recovery"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"
import { buttonVariants } from "@/src/shared/components/ui/button"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { cn } from "@/src/shared/lib/utils"
import { ArrowLeftIcon, ShieldAlertIcon } from "lucide-react"
import Link from "next/link"

export function ResetPasswordScreen() {
  return <ResetPasswordScreenBody />
}

function ResetPasswordScreenBody() {
  const recoverySession = useRecoverySession()
  const resetMutation = useResetPassword()
  const linkState = resolveResetLinkState({
    isLoading: recoverySession.isPending,
    hasError: recoverySession.isError,
    hasSession: Boolean(recoverySession.data?.session),
  })

  if (linkState === "checking") {
    return <LoadingView />
  }

  const email = recoverySession.data?.user?.email

  return (
    <div className="flex h-screen flex-col">
      <AuthPageHeader />
      <main className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-6">
        <div className="flex w-full max-w-md flex-col gap-6">
          {linkState === "expired" ? (
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="rounded-full bg-muted p-4">
                <ShieldAlertIcon className="size-10 text-primary" />
              </div>
              <h1 className="text-2xl font-semibold">El enlace ya no sirve</h1>
              <p className="text-muted-foreground">
                Los enlaces vencen o se usan una sola vez. Pide uno nuevo para
                cambiar tu contraseña.
              </p>
              <Link
                href={APP_ROUTES.auth.forgotPassword}
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                <ArrowLeftIcon className="size-4 shrink-0" />
                Pedir un enlace nuevo
              </Link>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold">Nueva contraseña</h1>
                <p className="text-sm text-muted-foreground">
                  {email
                    ? `Cambias la contraseña de ${email}.`
                    : "Escribe la contraseña con la que entrarás la próxima vez."}
                </p>
              </div>

              <ResetPasswordForm
                formId="reset-password-form"
                isPending={resetMutation.isPending}
                error={resetMutation.error}
                onSubmit={(password) => {
                  resetMutation.mutate(password)
                }}
              />
            </>
          )}
        </div>
      </main>
    </div>
  )
}
