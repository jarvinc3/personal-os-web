import { AppLogo } from "@/src/shared/components/shell/app-logo"
import { landingUrl } from "@/src/shared/constants/landing.mjs"

/** Membrete de las pantallas de acceso: logo, nombre y vuelta al sitio. */
export function AuthPageHeader() {
  return (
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
  )
}
