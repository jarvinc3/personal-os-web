"use client"

import Link from "next/link"

import { HeroReceivablesLine } from "@/src/modules/finance/products/components/hero/hero-receivables-line"

type HeroNetWorthFallbackProps = {
  label: string
  href: string
  hasSlices: boolean
  receivables: string | null
}

export function HeroNetWorthFallback({
  label,
  href,
  hasSlices,
  receivables,
}: HeroNetWorthFallbackProps) {
  return (
    <div className="flex flex-col items-center gap-1 px-2 pb-2">
      <Link
        href={href}
        aria-label="Ver desglose del patrimonio"
        className="rounded-md text-3xl font-bold tracking-tight text-foreground tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {label}
      </Link>
      {hasSlices ? (
        <p className="text-xs text-muted-foreground">
          Sin saldos para graficar
        </p>
      ) : null}
      {receivables ? (
        <HeroReceivablesLine
          amount={receivables}
          className="flex items-center gap-1 text-xs text-muted-foreground"
        />
      ) : null}
    </div>
  )
}
