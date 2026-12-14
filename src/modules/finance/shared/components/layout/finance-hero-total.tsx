import Link from "next/link"
import type { ReactNode } from "react"

const TOTAL_CLASS =
  "text-center text-4xl font-bold tracking-tight break-words text-foreground tabular-nums"

type FinanceHeroTotalProps = {
  children: ReactNode
} & (
  | { href: string; ariaLabel: string }
  | { href?: undefined; ariaLabel?: undefined }
)

/** Importe principal de la cabecera, centrado y en grande. */
export function FinanceHeroTotal({
  children,
  href,
  ariaLabel,
}: FinanceHeroTotalProps) {
  if (href) {
    return (
      <h2 className={TOTAL_CLASS}>
        <Link
          href={href}
          aria-label={ariaLabel}
          className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {children}
        </Link>
      </h2>
    )
  }
  return <h2 className={TOTAL_CLASS}>{children}</h2>
}
