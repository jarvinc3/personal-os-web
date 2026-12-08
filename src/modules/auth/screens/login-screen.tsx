"use client"

import { useAuth, useAuthGuard } from "@/src/modules/auth"
import { DesktopAuthEntry } from "@/src/modules/auth/components/desktop-auth-entry"
import { MobileAuthEntry } from "@/src/modules/auth/components/mobile-auth-entry"
import { WelcomePagination } from "@/src/modules/auth/components/welcome-pagination"
import { AppLogo } from "@/src/shared/components/shell/app-logo"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { appAssets } from "@/src/shared/constants/app-assets"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { landingUrl } from "@/src/shared/constants/landing.mjs"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Suspense, useEffect } from "react"

export function LoginScreen() {
  return <LoginScreenBody />
}

function LoginScreenBody() {
  const router = useRouter()
  const { isAuthenticated } = useAuthGuard()
  const auth = useAuth()

  useEffect(() => {
    if (isAuthenticated) {
      router.replace(APP_ROUTES.app.home)
    }
  }, [isAuthenticated, router])

  // No bootstrap gate: a stale stored session must not block the form while
  // `/users/me` is slow. The effect redirects once the profile hydrates.
  if (isAuthenticated) {
    return (
      <div className="flex min-h-screen w-full flex-1 items-center justify-center">
        <Spinner className="size-6" />
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col">
      <nav className="flex flex-row items-center gap-3 p-4">
        <a
          href={landingUrl()}
          className="flex flex-row items-center gap-3 transition-opacity hover:opacity-80"
        >
          <AppLogo size="lg" className="rounded-md" priority />
          <div className="flex-1">
            <p className="text-base font-bold text-foreground">Personal OS</p>
            <p className="text-xs text-muted-foreground">Tu espacio personal</p>
          </div>
        </a>
      </nav>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <DesktopAuthEntry auth={auth} />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-6 md:p-4">
            <Image
              src={appAssets.welcomeIllustrationLight}
              alt="Ilustración de bienvenida"
              width={650}
              height={300}
              sizes="(max-width: 767px) calc(100vw - 2rem), 50vw"
              className="h-auto max-h-full w-auto max-w-full object-contain dark:hidden"
              priority
            />
            <Image
              src={appAssets.welcomeIllustrationDark}
              alt=""
              aria-hidden
              width={650}
              height={300}
              sizes="(max-width: 767px) calc(100vw - 2rem), 50vw"
              className="hidden h-auto max-h-full w-auto max-w-full object-contain dark:block"
              priority
            />
          </div>

          <div className="flex shrink-0 flex-col gap-10 px-8">
            <h1 className="text-4xl leading-[1.05] font-bold tracking-tight text-foreground">
              Mantén tu
              <br />
              mente fresca
            </h1>

            <div className="flex flex-row items-center justify-between pb-4">
              <WelcomePagination />
              <Suspense fallback={null}>
                <MobileAuthEntry auth={auth} />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
