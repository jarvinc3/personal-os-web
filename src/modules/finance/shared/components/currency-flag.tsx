"use client"

import { currencyFlagRegion } from "@/src/modules/finance/shared/lib/currency/finance-currency"
import { narrowCurrencySymbol } from "@/src/modules/finance/shared/lib/money/money"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/src/shared/components/ui/avatar"
import { cn } from "@/src/shared/lib/utils"
import Image from "next/image"

/**
 * Raster flag. Emoji regional indicators render as the two letters ("DO")
 * when the platform font has no flag glyphs.
 */
export function CurrencyFlag({
  code,
  className,
}: {
  code: string
  className?: string
}) {
  const region = currencyFlagRegion(code)
  if (!region) {
    return null
  }
  const flagUrl = `https://flagcdn.com/24x18/${region.toLowerCase()}.png`
  return (
    <Avatar
      className={cn(
        "h-[18px] w-6 rounded-[3px] after:rounded-[3px]",
        className
      )}
    >
      <AvatarImage
        keepMounted
        src={flagUrl}
        alt=""
        className="aspect-auto rounded-[3px] object-cover"
        render={
          <Image src={flagUrl} alt="" width={24} height={18} unoptimized />
        }
      />
      <AvatarFallback className="rounded-[3px] text-[9px] font-semibold uppercase">
        {region}
      </AvatarFallback>
    </Avatar>
  )
}

export function CurrencyTriggerLabel({ code }: { code: string }) {
  const normalized = code.trim().toUpperCase()
  const symbol = narrowCurrencySymbol(normalized)
  return (
    <span className="inline-flex items-center gap-1.5">
      <CurrencyFlag code={normalized} />
      <span>{symbol ? `${normalized} ${symbol}` : normalized}</span>
    </span>
  )
}
