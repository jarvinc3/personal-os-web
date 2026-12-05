import { LoadingView } from "@/src/shared/components/feedback/loading-view"
import { LoginScreen } from "@/src/modules/auth/screens/login-screen"
import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede a tu cuenta de Personal OS.",
}

export default function LoginRoute() {
  return (
    <Suspense fallback={<LoadingView />}>
      <LoginScreen />
    </Suspense>
  )
}
