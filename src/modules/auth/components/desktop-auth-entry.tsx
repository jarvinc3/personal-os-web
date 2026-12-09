"use client"

import { useState } from "react"

import { AuthFormFooter } from "@/src/modules/auth/components/auth-form-footer"
import { LoginForm } from "@/src/modules/auth/components/login-form"
import { RegisterForm } from "@/src/modules/auth/components/register-form"
import { LegalNotice } from "@/src/shared/components/legal/legal-notice"
import type { AuthActions } from "@/src/modules/auth/hooks/use-auth"

type AuthMode = "login" | "register"

const DESKTOP_LOGIN_FORM_ID = "desktop-login-form"
const DESKTOP_REGISTER_FORM_ID = "desktop-register-form"

export function DesktopAuthEntry({ auth }: { auth: AuthActions }) {
  const [authMode, setAuthMode] = useState<AuthMode>("login")
  const { loginMutation, loginWithGoogleMutation, registerMutation } = auth

  return (
    <div className="hidden flex-1 flex-col items-center justify-center gap-4 p-4 md:flex">
      {authMode === "login" ? (
        <>
          <LoginForm
            formId={DESKTOP_LOGIN_FORM_ID}
            error={loginMutation.error}
            isPending={loginMutation.isPending}
            onSubmit={async (payload) => {
              await loginMutation.mutateAsync(payload)
            }}
          />
          <AuthFormFooter
            formId={DESKTOP_LOGIN_FORM_ID}
            isGooglePending={loginWithGoogleMutation.isPending}
            isPrimaryPending={loginMutation.isPending}
            primaryLabel="Iniciar sesión"
            primaryPendingLabel="Ingresando..."
            switchAction="Regístrate"
            switchPrompt="¿No tienes una cuenta?"
            onGooglePress={() => loginWithGoogleMutation.mutate(undefined)}
            onSwitchPress={() => setAuthMode("register")}
          />
        </>
      ) : (
        <>
          <RegisterForm
            formId={DESKTOP_REGISTER_FORM_ID}
            error={registerMutation.error}
            isPending={registerMutation.isPending}
            onSubmit={async (payload) => {
              await registerMutation.mutateAsync(payload)
            }}
          />
          <AuthFormFooter
            formId={DESKTOP_REGISTER_FORM_ID}
            isGooglePending={loginWithGoogleMutation.isPending}
            isPrimaryPending={registerMutation.isPending}
            primaryLabel="Crear cuenta"
            primaryPendingLabel="Creando cuenta..."
            switchAction="Iniciar sesión"
            switchPrompt="¿Ya tienes una cuenta?"
            onGooglePress={() => loginWithGoogleMutation.mutate(undefined)}
            onSwitchPress={() => setAuthMode("login")}
          />
          <LegalNotice />
        </>
      )}
    </div>
  )
}
