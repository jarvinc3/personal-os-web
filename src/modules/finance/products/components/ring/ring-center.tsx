"use client"

import Link from "next/link"

type RingCenterProps = {
  leftPercent: number
  widthPercent: number
  label: string
  value: string
  debt: string | null
  href: string | undefined
}

export function RingCenter({
  leftPercent,
  widthPercent,
  label,
  value,
  debt,
  href,
}: RingCenterProps) {
  return (
    <div
      aria-hidden={href ? undefined : true}
      className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 text-center"
      style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
    >
      <p className="truncate text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase sm:text-[11px]">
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
