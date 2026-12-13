import { HeaderBackButton } from "@/src/shared/components/shell/header/header-back-button"
import { HeaderTitle } from "@/src/shared/components/shell/header/header-title"
import { cn } from "@/src/shared/lib/utils"
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

/** `dark` y `light` son el acento del encabezado, oscuro o claro; `none` no pinta fondo. */
export type SecondaryHeaderSurface = "none" | "dark" | "light"

/**
 * Controles sobre el acento del encabezado. En un acento claro el blanco no llega
 * a AA y pasan a negro, como el texto.
 */
const ACCENT_SURFACE_CLASS = {
  dark: {
    text: "text-white",
    back: "border-white/40 bg-white/20 text-white hover:bg-white/30 hover:text-white",
    actions:
      "[&_button]:border-white/40 [&_button]:bg-white/20 [&_button]:text-white [&_button]:hover:bg-white/30 [&_button]:hover:text-white",
  },
  light: {
    text: "text-black",
    back: "border-black/30 bg-black/10 text-black hover:bg-black/20 hover:text-black",
    actions:
      "[&_button]:border-black/30 [&_button]:bg-black/10 [&_button]:text-black [&_button]:hover:bg-black/20 [&_button]:hover:text-black",
  },
} as const

type SecondaryHeaderProps = {
  title: ReactNode
  actions?: ReactNode
  onBack: () => void
  pending?: boolean
  surface?: SecondaryHeaderSurface
  backIcon?: LucideIcon
  backLabel?: string
}

export function SecondaryHeader({
  title,
  actions,
  onBack,
  pending,
  surface = "none",
  backIcon,
  backLabel,
}: SecondaryHeaderProps) {
  const surfaceClass =
    surface === "none" ? undefined : ACCENT_SURFACE_CLASS[surface]

  return (
    <div
      className={cn(
        "grid w-full grid-cols-[auto_1fr_auto] items-center gap-2 px-4 lg:px-6",
        surfaceClass?.text
      )}
    >
      <HeaderBackButton
        onBack={onBack}
        pending={pending}
        icon={backIcon}
        label={backLabel}
        className={surfaceClass?.back}
      />
      <div className="min-w-0 justify-self-center">
        <HeaderTitle title={title} centered />
      </div>
      <div
        className={cn("flex items-center justify-end", surfaceClass?.actions)}
      >
        {actions ?? <span className="size-8" aria-hidden="true" />}
      </div>
    </div>
  )
}
