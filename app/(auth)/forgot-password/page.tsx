import { LoadingView } from "@/src/shared/components/feedback/loading-view"
import { ForgotPasswordScreen } from "@/src/modules/auth/screens/forgot-password-screen"
import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Recuperar contraseña",
  description: "Pide el enlace para cambiar la contraseña de tu cuenta.",
}

export default function ForgotPasswordRoute() {
  return (
    <Suspense fallback={<LoadingView />}>
      <ForgotPasswordScreen />
    </Suspense>
  )
}
