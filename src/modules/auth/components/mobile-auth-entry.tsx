"use client"

import type { AuthActions } from "@/src/modules/auth/hooks/use-auth"
import { LoginSheet } from "@/src/modules/auth/components/login-sheet"
import { RegisterSheet } from "@/src/modules/auth/components/register-sheet"
import { Button } from "@/src/shared/components/ui/button"
import { useIsMobile } from "@/src/shared/hooks/use-mobile"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { ArrowRight } from "lucide-react"

/**
 * Los sheets viven en su propio límite porque `useSheetParam` lee la URL y, si
 * se llamara en la pantalla, Next dejaría el formulario fuera del HTML: entre
 * el primer pintado y la hidratación el clic se perdía sin respuesta.
 */
export function MobileAuthEntry({ auth }: { auth: AuthActions }) {
  const isMobile = useIsMobile()
  const { open: openLoginSheet, setOpen: setOpenLoginSheet } =
    useSheetParam("login-sheet")
  const { open: openRegisterSheet, setOpen: setOpenRegisterSheet } =
    useSheetParam("register-sheet")

  if (!isMobile) {
    return null
  }

  return (
    <>
      <Button
        type="button"
        aria-label="Iniciar sesión"
        className="rounded-full p-6 md:hidden"
        size="icon-lg"
        onClick={() => {
          setOpenLoginSheet(true)
        }}
      >
        <ArrowRight className="size-6" strokeWidth={2.25} />
      </Button>

      <LoginSheet
        open={openLoginSheet}
        onOpenChange={setOpenLoginSheet}
        auth={auth}
        onSwitchToRegister={() => setOpenRegisterSheet(true)}
      />

      <RegisterSheet
        open={openRegisterSheet}
        onOpenChange={setOpenRegisterSheet}
        auth={auth}
        onSwitchToLogin={() => setOpenLoginSheet(true)}
      />
    </>
  )
}
