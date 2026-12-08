"use client"

import Link from "next/link"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import type {
  MerchantCardCategory,
  MerchantCardSource,
} from "@/src/modules/finance/merchants/components/merchant-card"
import { cn } from "@/src/shared/lib/utils"

type MerchantInlineCardProps = {
  merchant: MerchantCardSource
  category: MerchantCardCategory | null
  href: string | undefined
  disabled: boolean
  onPress: (() => void) | undefined
}

export function MerchantInlineCard({
  merchant,
  category,
  href,
  disabled,
  onPress,
}: MerchantInlineCardProps) {
  const mention = (
    <>
      <BrandLogo name={merchant.name} logoUrl={merchant.logoUrl} size={16} />
      <span className="min-w-0 truncate text-sm font-medium">
        {merchant.name}
      </span>
      {category?.icon ? (
        <span className="shrink-0 text-xs" aria-hidden>
          {category.icon}
        </span>
      ) : null}
    </>
  )

  if (href && !disabled) {
    return (
      <Link
        href={href}
        className="inline-flex max-w-full min-w-0 items-center gap-1.5 align-middle"
      >
        {mention}
      </Link>
    )
  }

  if (onPress) {
    return (
      <button
        type="button"
        onClick={onPress}
        disabled={disabled}
        className="inline-flex max-w-full min-w-0 items-center gap-1.5 align-middle disabled:opacity-50"
      >
        {mention}
      </button>
    )
  }

  return (
    <span
      className={cn(
        "inline-flex max-w-full min-w-0 items-center gap-1.5 align-middle",
        disabled && "opacity-50"
      )}
    >
      {mention}
    </span>
  )
}
