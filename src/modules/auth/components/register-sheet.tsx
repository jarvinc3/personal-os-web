"use client"

import type { AuthActions } from "@/src/modules/auth"
import { AuthFormFooter } from "@/src/modules/auth/components/auth-form-footer"
import { RegisterForm } from "@/src/modules/auth/components/register-form"
import { LegalNotice } from "@/src/shared/components/legal/legal-notice"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"

const SHEET_REGISTER_FORM_ID = "sheet-register-form"

type RegisterSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  auth: AuthActions
  onSwitchToLogin: () => void
}

export function RegisterSheet({
  open,
  onOpenChange,
  auth,
  onSwitchToLogin,
}: RegisterSheetProps) {
  const { loginWithGoogleMutation, registerMutation } = auth

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Crear cuenta"
          description="Regístrate para empezar."
        />
        <SheetBody>
          <RegisterForm
            formId={SHEET_REGISTER_FORM_ID}
            error={registerMutation.error}
            isPending={registerMutation.isPending}
            onSubmit={async (payload) => {
              await registerMutation.mutateAsync(payload)
            }}
          />
          <AuthFormFooter
            formId={SHEET_REGISTER_FORM_ID}
            isGooglePending={loginWithGoogleMutation.isPending}
            isPrimaryPending={registerMutation.isPending}
            primaryLabel="Crear cuenta"
            primaryPendingLabel="Creando cuenta..."
            switchAction="Iniciar sesión"
            switchPrompt="¿Ya tienes una cuenta?"
            onGooglePress={() => loginWithGoogleMutation.mutate(undefined)}
            onSwitchPress={onSwitchToLogin}
          />
          <LegalNotice />
        </SheetBody>
      </DrawerContent>
    </Drawer>
  )
}
