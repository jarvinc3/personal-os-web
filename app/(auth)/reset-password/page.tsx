import { LoadingView } from "@/src/shared/components/feedback/loading-view"
import { ResetPasswordScreen } from "@/src/modules/auth/screens/reset-password-screen"
import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Nueva contraseña",
  description: "Elige la contraseña con la que entrarás a tu cuenta.",
}

export default function ResetPasswordRoute() {
  return (
    <Suspense fallback={<LoadingView />}>
      <ResetPasswordScreen />
    </Suspense>
  )
}
