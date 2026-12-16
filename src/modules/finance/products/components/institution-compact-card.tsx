"use client"

import {
  BanknoteIcon,
  Building2Icon,
  CheckIcon,
  CreditCardIcon,
} from "lucide-react"
import Link from "next/link"

import { InstitutionCompactBalance } from "@/src/modules/finance/products/components/institution-compact-balance"
import { InstitutionIrregularityMarks } from "@/src/modules/finance/products/components/institution-irregularity-marks"
import { InstitutionProductCounts } from "@/src/modules/finance/products/components/institution-product-counts"
import type { InstitutionCardModel } from "@/src/modules/finance/products/lib/institution-card"
import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { EntitySurface } from "@/src/modules/finance/shared/components/entity-surface"
import { IconBadge } from "@/src/shared/components/data-display/icon-badge"
import {
  LinkPendingOverlay,
  PendingSurface,
} from "@/src/shared/components/shell/navigation-pending"
import { cn } from "@/src/shared/lib/utils"

export type InstitutionWalletDetail = "none" | "counts" | "balance"

type InstitutionCompactCardProps = {
  card: InstitutionCardModel
  href: string | undefined
  selected: boolean
  disabled: boolean
  isPending: boolean
  detail: InstitutionWalletDetail
  /** Dato corto bajo el nombre, como el tipo y país de una entrada del catálogo. */
  meta?: string
  onClick: () => void
}

export function InstitutionCompactCard({
  card,
  href,
  selected,
  disabled,
  isPending,
  detail,
  meta,
  onClick,
}: InstitutionCompactCardProps) {
  const KindIcon = card.kind === "institution" ? Building2Icon : CreditCardIcon
  const className = cn(
    "relative flex w-full cursor-pointer items-center gap-3 overflow-hidden rounded-2xl p-3 text-left text-white outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
    disabled && "cursor-not-allowed opacity-60",
    selected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
    isPending && "pointer-events-none"
  )
  const content = (
    <>
      <EntitySurface shape="hexagons" size="sm" />

      {card.isCash ? (
        <IconBadge size={36} className="relative z-10 bg-white">
          <BanknoteIcon
            className="size-5 text-emerald-700"
            strokeWidth={2.25}
            aria-hidden
          />
        </IconBadge>
      ) : (
        <BrandLogo
          name={card.name || card.monogram}
          logoUrl={card.logoUrl}
          size={36}
          className="relative z-10 shrink-0"
        />
      )}

      <span className="relative z-10 flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-semibold">{card.name}</span>
        {meta ? (
          <span className="truncate text-xs text-white/70">{meta}</span>
        ) : null}
        {detail === "counts" && card.counts ? (
          <InstitutionProductCounts counts={card.counts} compact />
        ) : null}
        {detail === "balance" ? (
          <span className="truncate text-xs text-white/70">
            {card.balanceLabel}
          </span>
        ) : null}
      </span>

      {detail === "balance" ? <InstitutionCompactBalance card={card} /> : null}

      <span className="relative z-10 flex shrink-0 items-center gap-1.5">
        <InstitutionIrregularityMarks irregularities={card.irregularities} />
        {selected ? (
          <IconBadge size={20} className="bg-white">
            <CheckIcon className="size-3.5 text-emerald-700" aria-hidden />
          </IconBadge>
        ) : (
          <KindIcon
            className="size-4 shrink-0"
            style={{ color: "rgba(255,255,255,0.6)" }}
            aria-hidden
          />
        )}
      </span>

      {isPending ? (
        <PendingSurface
          className="rounded-xl bg-black/45"
          spinnerClassName="size-6 text-white"
        />
      ) : null}
    </>
  )

  if (href && !disabled) {
    return (
      <Link
        href={href}
        aria-label={`Abrir ${card.name}`}
        className={className}
        style={{ backgroundColor: card.color }}
      >
        {content}
        <LinkPendingOverlay />
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isPending || disabled}
      aria-busy={isPending || undefined}
      aria-pressed={selected || undefined}
      aria-label={`Abrir ${card.name}`}
      className={className}
      style={{ backgroundColor: card.color }}
    >
      {content}
    </button>
  )
}
