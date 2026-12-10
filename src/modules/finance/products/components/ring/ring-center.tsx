"use client"

import Link from "next/link"

type RingCenterContentProps = {
  label: string
  value: string
  debt: string | null
  href?: string
}

/** Centre label of a balance chart; it has no positioning of its own. */
export function RingCenterContent({
  label,
  value,
  debt,
  href,
}: RingCenterContentProps) {
  return (
    <div className="text-center">
      <p className="text-[10px] font-medium tracking-[0.14em] text-balance text-muted-foreground uppercase sm:text-[11px]">
        {label}
      </p>
      {href ? (
        <Link
          href={href}
          aria-label="Ver desglose del patrimonio"
          className="pointer-events-auto inline-block max-w-full rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="block max-w-full text-base leading-tight font-bold break-words text-foreground tabular-nums sm:text-lg">
            {value}
          </span>
        </Link>
      ) : (
        <p className="max-w-full text-base leading-tight font-bold break-words text-foreground tabular-nums sm:text-lg">
          {value}
        </p>
      )}
      {debt ? (
        <p className="text-xs font-medium break-words text-muted-foreground sm:text-sm">
          Deuda {debt}
        </p>
      ) : null}
    </div>
  )
}
