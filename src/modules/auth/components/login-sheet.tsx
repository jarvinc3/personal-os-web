"use client"

import type { AuthActions } from "@/src/modules/auth"
import { AuthFormFooter } from "@/src/modules/auth/components/auth-form-footer"
import { LoginForm } from "@/src/modules/auth/components/login-form"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"

const SHEET_LOGIN_FORM_ID = "sheet-login-form"

type LoginSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  auth: AuthActions
  onSwitchToRegister: () => void
}

export function LoginSheet({
  open,
  onOpenChange,
  auth,
  onSwitchToRegister,
}: LoginSheetProps) {
  const { loginMutation, loginWithGoogleMutation } = auth

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Iniciar sesión"
          description="Accede con email o Google."
        />
        <SheetBody>
          <LoginForm
            formId={SHEET_LOGIN_FORM_ID}
            error={loginMutation.error}
            isPending={loginMutation.isPending}
            onSubmit={async (payload) => {
              await loginMutation.mutateAsync(payload)
            }}
          />
          <AuthFormFooter
            formId={SHEET_LOGIN_FORM_ID}
            isGooglePending={loginWithGoogleMutation.isPending}
            isPrimaryPending={loginMutation.isPending}
            primaryLabel="Iniciar sesión"
            primaryPendingLabel="Ingresando..."
            switchAction="Regístrate"
            switchPrompt="¿No tienes una cuenta?"
            onGooglePress={() => loginWithGoogleMutation.mutate(undefined)}
            onSwitchPress={onSwitchToRegister}
          />
        </SheetBody>
      </DrawerContent>
    </Drawer>
  )
}
