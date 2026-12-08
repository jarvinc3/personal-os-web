"use client"

import { WalletIcon } from "lucide-react"
import type { ReactNode } from "react"

import type { RingStackSlice } from "@/src/modules/finance/shared/lib/instruments/wallet/ring-stack"
import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { cn } from "@/src/shared/lib/utils"

function badgeContent(slice: RingStackSlice): ReactNode {
  if (slice.kind === "cash") {
    return <WalletIcon className="size-4 sm:size-5" />
  }
  if (slice.logoUrl) {
    return (
      <BrandLogo
        name={slice.name}
        logoUrl={slice.logoUrl}
        size={36}
        className="size-full rounded-lg bg-transparent text-white sm:rounded-xl"
      />
    )
  }
  return slice.monogram
}

type FinanceRingLegendProps = {
  slices: RingStackSlice[]
  activeKey: string | null
  onSelect: (key: string) => void
  className?: string
}

export function FinanceRingLegend({
  slices,
  activeKey,
  onSelect,
  className,
}: FinanceRingLegendProps) {
  return (
    <ul className={cn("flex min-w-0 flex-col gap-1", className)}>
      {slices.map((slice) => {
        const isActive = slice.key === activeKey
        return (
          <li key={slice.key}>
            <button
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelect(slice.key)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2 rounded-xl px-1.5 py-2 text-left transition-colors sm:gap-3 sm:px-2",
                isActive ? "bg-muted" : "hover:bg-muted/50"
              )}
            >
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg text-[0.6rem] font-semibold text-white sm:size-9 sm:rounded-xl sm:text-xs"
                style={{ backgroundColor: slice.color }}
              >
                {badgeContent(slice)}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-semibold text-foreground sm:text-base">
                  {slice.name}
                </span>
                <span className="text-xs whitespace-nowrap text-muted-foreground sm:text-sm">
                  {slice.amountLabel}
                </span>
              </span>
              <span className="max-w-[45%] shrink-0 text-right text-xs leading-tight font-semibold text-foreground tabular-nums sm:text-sm">
                {slice.percentLabel}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
