"use client"

import { CheckIcon, CopyIcon } from "lucide-react"
import Link from "next/link"
import type { CSSProperties, ReactNode } from "react"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import type {
  MerchantCardCategory,
  MerchantCardSource,
} from "@/src/modules/finance/merchants/components/merchant-card"
import { Badge } from "@/src/shared/components/ui/badge"
import { Card, CardFooter } from "@/src/shared/components/ui/card"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

type MerchantCompactCardProps = {
  merchant: MerchantCardSource
  category: MerchantCardCategory | null
  tintStyle: CSSProperties | undefined
  duplicate: boolean
  selected: boolean
  disabled: boolean
  href: string | undefined
  onPress: (() => void) | undefined
  footer?: ReactNode
}

export function MerchantCompactCard({
  merchant,
  category,
  tintStyle,
  duplicate,
  selected,
  disabled,
  href,
  onPress,
  footer,
}: MerchantCompactCardProps) {
  const compactBody = (
    <>
      <BrandLogo name={merchant.name} logoUrl={merchant.logoUrl} size={32} />
      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        <span className="truncate text-sm font-semibold">{merchant.name}</span>
        {category?.icon ? (
          <span className="shrink-0 text-xs" aria-hidden>
            {category.icon}
          </span>
        ) : null}
      </span>
      {duplicate ? (
        <Badge variant="warning">
          <CopyIcon className="size-3" aria-hidden />
          ¿Duplicado?
        </Badge>
      ) : null}
      {selected ? (
        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <CheckIcon className="size-3.5" aria-hidden />
        </span>
      ) : null}
    </>
  )
  const compactClassName = cn(
    "relative flex w-full items-center gap-2.5 overflow-hidden rounded-xl border p-2.5 text-left",
    tintStyle ? "border-transparent" : "border-border bg-card",
    disabled && "cursor-not-allowed opacity-50",
    !disabled && (href || onPress) && PRESSABLE_CLASS,
    selected && "ring-2 ring-primary ring-offset-2 ring-offset-background"
  )

  if (footer) {
    return (
      <Card
        className={cn(
          "gap-0 rounded-xl bg-card p-2.5",
          tintStyle && "border-transparent"
        )}
        style={tintStyle}
      >
        <span className="flex w-full items-center gap-2.5">{compactBody}</span>
        <CardFooter className="mt-2 w-full rounded-b-xl border-t border-border/60 px-0 pt-2">
          {footer}
        </CardFooter>
      </Card>
    )
  }

  if (href && !disabled) {
    return (
      <Link
        href={href}
        className={compactClassName}
        style={tintStyle}
        aria-label={`Abrir ${merchant.name}`}
      >
        {compactBody}
        <LinkPendingOverlay />
      </Link>
    )
  }

  if (onPress) {
    return (
      <button
        type="button"
        onClick={onPress}
        disabled={disabled}
        className={compactClassName}
        style={tintStyle}
        aria-label={`Abrir ${merchant.name}`}
      >
        {compactBody}
      </button>
    )
  }

  return (
    <div className={compactClassName} style={tintStyle}>
      {compactBody}
    </div>
  )
}
