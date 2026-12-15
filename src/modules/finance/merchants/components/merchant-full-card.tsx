"use client"

import { CopyIcon } from "lucide-react"
import Link from "next/link"
import type { CSSProperties } from "react"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { CategoryCard } from "@/src/modules/finance/shared/components/category-card"
import { Money } from "@/src/modules/finance/shared/components/money"
import type {
  MerchantCardCategory,
  MerchantCardSource,
} from "@/src/modules/finance/merchants/components/merchant-card"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { Badge } from "@/src/shared/components/ui/badge"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

type MerchantFullCardProps = {
  merchant: MerchantCardSource
  category: MerchantCardCategory | null
  display: FinanceMoneyDisplay
  tintStyle: CSSProperties | undefined
  size: "list" | "header"
  duplicate: boolean
  suggested: boolean
  selected: boolean
  disabled: boolean
  href: string | undefined
  onPress: (() => void) | undefined
}

export function MerchantFullCard({
  merchant,
  category,
  display,
  tintStyle,
  size,
  duplicate,
  suggested,
  selected,
  disabled,
  href,
  onPress,
}: MerchantFullCardProps) {
  const aliases = merchant.aliases ?? []
  const movementsLabel =
    merchant.monthMovements === undefined
      ? null
      : merchant.monthMovements > 0
        ? `${merchant.monthMovements} mov. este mes`
        : "Sin movimientos este mes"

  const fullBody = (
    <>
      <span className="flex items-start gap-3">
        <BrandLogo
          name={merchant.name}
          logoUrl={merchant.logoUrl}
          size={size === "header" ? 48 : 44}
        />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex items-start justify-between gap-2">
            <span className="min-w-0">
              <span className="font-display block truncate text-base font-semibold">
                {merchant.name}
              </span>
              {size === "header" && aliases.length > 0 ? (
                <span className="block truncate text-xs text-muted-foreground">
                  También: {aliases.join(", ")}
                </span>
              ) : null}
            </span>
            <span className="flex shrink-0 items-center gap-1">
              {suggested ? <Badge variant="info">Sugerida</Badge> : null}
              {duplicate ? (
                <Badge variant="warning">
                  <CopyIcon className="size-3" aria-hidden />
                  ¿Duplicado?
                </Badge>
              ) : null}
            </span>
          </span>
          <span className="flex flex-wrap items-center gap-1.5">
            <CategoryCard
              name={category?.name ?? "Sin categoría"}
              icon={category?.icon ?? null}
              color={category?.color ?? null}
              isSystem={false}
              variant="chip"
            />
            {movementsLabel ? (
              <span className="text-xs text-muted-foreground">
                {movementsLabel}
              </span>
            ) : null}
          </span>
        </span>
      </span>
      {merchant.monthSpend === undefined ? null : (
        <span className="flex items-end justify-between gap-2">
          <span className="text-xs text-muted-foreground">Gasto del mes</span>
          <span className="text-base font-semibold tabular-nums">
            <Money value={merchant.monthSpend} display={display} />
          </span>
        </span>
      )}
    </>
  )
  const fullClassName = cn(
    "flex w-full flex-col gap-3 overflow-hidden rounded-2xl border p-4 text-left",
    tintStyle ? "border-transparent" : "border-border bg-card",
    disabled && "cursor-not-allowed opacity-50",
    !disabled && (href || onPress) && PRESSABLE_CLASS,
    selected && "ring-2 ring-primary ring-offset-2 ring-offset-background"
  )

  if (href && !disabled) {
    return (
      <Link
        href={href}
        className={fullClassName}
        style={tintStyle}
        aria-label={`Abrir ${merchant.name}`}
      >
        {fullBody}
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
        className={fullClassName}
        style={tintStyle}
        aria-label={`Abrir ${merchant.name}`}
      >
        {fullBody}
      </button>
    )
  }

  return (
    <div className={fullClassName} style={tintStyle}>
      {fullBody}
    </div>
  )
}
