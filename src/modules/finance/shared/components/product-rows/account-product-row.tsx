"use client"

import { CheckIcon } from "lucide-react"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { EntitySurface } from "@/src/modules/finance/shared/components/entity-surface"
import { InUseLock } from "@/src/modules/finance/shared/components/product-rows/in-use-lock"
import { ProductInlineMention } from "@/src/modules/finance/shared/components/product-rows/product-inline-mention"
import { ProductRowFrame } from "@/src/modules/finance/shared/components/product-rows/product-row-frame"
import { FINANCE_ACCOUNT_TYPE_LABEL } from "@/src/modules/finance/shared/constants/catalog"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import { needsWhiteTextShadow } from "@/src/shared/appearance"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

type AccountProductRowProps = {
  account: FinanceAccount
  display: FinanceMoneyDisplay
  onPress?: () => void
  href?: string
  disabled?: boolean
  /** Ring and check mark while the card is picked in a selector. */
  selected?: boolean
  /** Variante de la card; la galería /settings/appearance/cards la pinta (#272). */
  variant?: "full" | "compact" | "inline"
}

export function AccountProductRow({
  account,
  display,
  onPress,
  href,
  disabled = false,
  selected = false,
  variant = "full",
}: AccountProductRowProps) {
  if (variant === "inline") {
    return (
      <ProductInlineMention href={href} disabled={disabled} onPress={onPress}>
        <BrandLogo
          name={account.institutionName ?? account.name}
          logoUrl={account.institutionLogoUrl}
          size={20}
          className="shrink-0"
        />
        <span className="min-w-0 truncate text-sm font-medium">
          {account.name}
        </span>
      </ProductInlineMention>
    )
  }

  return (
    <AccountProductCard
      account={account}
      display={display}
      onPress={onPress}
      href={href}
      disabled={disabled}
      selected={selected}
      compact={variant === "compact"}
    />
  )
}

function AccountProductCard({
  account,
  display,
  onPress,
  href,
  disabled,
  selected,
  compact,
}: {
  account: FinanceAccount
  display: FinanceMoneyDisplay
  onPress?: () => void
  href?: string
  disabled: boolean
  selected: boolean
  compact: boolean
}) {
  const lastFour = account.accountNumberLast4
  const subtitle = lastFour
    ? `${FINANCE_ACCOUNT_TYPE_LABEL[account.type]} · •••• ${lastFour}`
    : `${FINANCE_ACCOUNT_TYPE_LABEL[account.type]} · ${account.currency}`
  const tint = account.color
  // La sombra solo hace falta sobre los tonos claros, donde el blanco pierde contraste.
  const amountClassName = cn(
    "font-semibold tabular-nums",
    tint && needsWhiteTextShadow(tint)
      ? "[text-shadow:0_1px_2px_rgb(0_0_0_/_0.45)]"
      : null
  )
  const className = cn(
    "group relative flex w-full items-center overflow-hidden text-left",
    "overflow-hidden",
    compact
      ? "gap-2 rounded-xl border p-2 pl-3"
      : "gap-3 rounded-2xl border p-2 pl-4",
    tint
      ? "border-transparent text-white"
      : "border-border bg-card text-foreground",
    disabled ? "cursor-not-allowed" : PRESSABLE_CLASS,
    selected && "ring-2 ring-primary ring-offset-2 ring-offset-background"
  )

  return (
    <ProductRowFrame
      href={href}
      disabled={disabled}
      onPress={onPress}
      className={className}
      style={tint ? { backgroundColor: tint } : undefined}
    >
      {tint ? <EntitySurface className={cn(disabled && "opacity-45")} /> : null}

      <BrandLogo
        name={account.institutionName ?? account.name}
        logoUrl={account.institutionLogoUrl}
        size={compact ? 32 : 44}
        className={cn("relative z-10 shrink-0", disabled && "opacity-45")}
      />

      <AccountProductText
        account={account}
        display={display}
        subtitle={subtitle}
        compact={compact}
        disabled={disabled}
        tint={tint}
        amountClassName={amountClassName}
      />
      {disabled ? <InUseLock onLightSurface={!tint} /> : null}
      {selected && !disabled ? (
        <span className="relative z-10 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <CheckIcon className="size-3.5" aria-hidden />
        </span>
      ) : null}
    </ProductRowFrame>
  )
}

function AccountProductText({
  account,
  display,
  subtitle,
  compact,
  disabled,
  tint,
  amountClassName,
}: {
  account: FinanceAccount
  display: FinanceMoneyDisplay
  subtitle: string
  compact: boolean
  disabled: boolean
  tint: string | null
  amountClassName: string
}) {
  return (
    <div
      className={cn(
        "relative z-10 flex min-w-0 flex-1 flex-col",
        compact ? "gap-0.5" : "gap-1",
        disabled && "opacity-45"
      )}
    >
      <div
        className={cn(
          "flex min-w-0",
          compact ? "items-baseline justify-between gap-2" : "flex-col"
        )}
      >
        <p
          className={cn(
            "truncate font-semibold",
            compact && "text-sm leading-tight"
          )}
        >
          {account.name}
        </p>
        {compact ? (
          <p
            className={cn(
              "shrink-0 text-[13px] leading-tight",
              amountClassName
            )}
          >
            {formatFinanceMoney(account.balance, {
              ...display,
              currency: account.currency,
            })}
          </p>
        ) : null}
        {!compact ? (
          <p
            className={cn(
              "truncate",
              "text-sm",
              tint ? "text-white/70" : "text-muted-foreground"
            )}
          >
            {subtitle}
          </p>
        ) : null}
      </div>
      {compact ? (
        <p
          className={cn(
            "truncate text-[11px] leading-tight",
            tint ? "text-white/70" : "text-muted-foreground"
          )}
        >
          {subtitle}
        </p>
      ) : (
        <p className={amountClassName}>
          {formatFinanceMoney(account.balance, {
            ...display,
            currency: account.currency,
          })}
        </p>
      )}
    </div>
  )
}
