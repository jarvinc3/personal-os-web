"use client"

import Link from "next/link"

import { ProposalCardEvidence } from "@/src/modules/finance/product-proposals/components/proposal-card-evidence"
import { ProposalCardProduct } from "@/src/modules/finance/product-proposals/components/proposal-card-product"
import { proposalReviewHint } from "@/src/modules/finance/product-proposals/lib/proposal-approval"
import { PROPOSAL_STATUS_BADGE_LABEL } from "@/src/modules/finance/product-proposals/lib/proposal-status"
import {
  proposalKindLabel,
  proposalProductDetail,
} from "@/src/modules/finance/product-proposals/lib/proposal-view"
import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  EmailProductProposal,
  EmailProductProposalStatus,
  FinanceAccount,
} from "@/src/modules/finance/shared/types/entities.types"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { Badge } from "@/src/shared/components/ui/badge"
import { Card } from "@/src/shared/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"

const STATUS_BADGE_VARIANT: Record<
  EmailProductProposalStatus,
  "warning" | "info" | "success" | "outline"
> = {
  PENDING: "warning",
  APPROVING: "info",
  APPROVED: "success",
  DISCARDED: "outline",
}

type ProposalCardProps = {
  proposal: EmailProductProposal
  accounts: readonly FinanceAccount[]
  display: FinanceMoneyDisplay
  locale: string
  /** Paso a paso de aprobación; la card entera abre esa revisión. */
  reviewHref?: string
}

/**
 * Una propuesta detectada en el correo con su evidencia. No es una entidad del
 * catálogo: es un borrador que se revisa y aprueba en un paso a paso.
 */
export function ProposalCard({
  proposal,
  accounts,
  display,
  locale,
  reviewHref,
}: ProposalCardProps) {
  const pending = proposal.status === "PENDING"
  const hint = pending ? proposalReviewHint(proposal) : null
  const institutionName = proposal.draft.institution.name.trim()

  const card = (
    <Card className="relative w-full gap-3 bg-card p-3">
      <Item variant="plain" className="items-start gap-3 p-0">
        <ItemMedia>
          <BrandLogo
            name={institutionName || proposal.draft.name}
            size={36}
            className="shrink-0"
          />
        </ItemMedia>
        <ItemContent className="min-w-0 gap-0.5">
          <ItemTitle className="w-full text-sm font-semibold">
            {proposal.draft.name}
          </ItemTitle>
          <ItemDescription className="truncate text-xs">
            {proposalProductDetail(proposal)}
          </ItemDescription>
          <ItemDescription className="truncate text-xs">
            {proposalKindLabel(proposal)}
            {institutionName ? ` · ${institutionName}` : ""}
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Badge variant={STATUS_BADGE_VARIANT[proposal.status]}>
            {PROPOSAL_STATUS_BADGE_LABEL[proposal.status]}
          </Badge>
        </ItemActions>
      </Item>

      <ProposalCardProduct
        proposal={proposal}
        accounts={accounts}
        display={display}
      />

      <ProposalCardEvidence proposal={proposal} locale={locale} />

      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </Card>
  )

  if (!pending || !reviewHref) {
    return card
  }

  return (
    <Link
      href={reviewHref}
      className="relative block rounded-2xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      {card}
      <LinkPendingOverlay />
    </Link>
  )
}
