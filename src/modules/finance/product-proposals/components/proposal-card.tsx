"use client"

import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows/account-product-row"
import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { countLabel } from "@/src/modules/finance/shared/lib/catalog/count-label"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { proposalReviewHint } from "@/src/modules/finance/product-proposals/lib/proposal-approval"
import { PROPOSAL_STATUS_BADGE_LABEL } from "@/src/modules/finance/product-proposals/lib/proposal-status"
import {
  proposalEvidenceRows,
  proposalKindLabel,
  proposalProductDetail,
} from "@/src/modules/finance/product-proposals/lib/proposal-view"
import type {
  EmailProductProposal,
  EmailProductProposalStatus,
  FinanceAccount,
} from "@/src/modules/finance/shared/types/entities.types"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"
import { buttonVariants } from "@/src/shared/components/ui/button"
import { Card, CardFooter } from "@/src/shared/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { cn } from "@/src/shared/lib/utils"
import {
  ArrowRightIcon,
  HashIcon,
  MailIcon,
  ShieldCheckIcon,
  WalletIcon,
  XIcon,
} from "lucide-react"
import Link from "next/link"

const STATUS_BADGE_VARIANT: Record<
  EmailProductProposalStatus,
  "warning" | "info" | "success" | "outline"
> = {
  PENDING: "warning",
  APPROVING: "info",
  APPROVED: "success",
  DISCARDED: "outline",
}

type ProposalCardBaseProps = {
  proposal: EmailProductProposal
  accounts: readonly FinanceAccount[]
  display: FinanceMoneyDisplay
  locale: string
  discarding: boolean
  onDiscard: () => void
}

type ProposalCardProps = ProposalCardBaseProps &
  (
    | {
        /** Paso a paso de aprobación con los formularios nativos. */
        reviewHref: string
        onReview?: never
      }
    | { reviewHref?: never; onReview: () => void }
  )

/**
 * Una propuesta detectada en el correo con su evidencia. No es una entidad del
 * catálogo: es un borrador que se revisa y aprueba en un paso a paso.
 */
export function ProposalCard({
  proposal,
  accounts,
  display,
  locale,
  discarding,
  reviewHref,
  onReview,
  onDiscard,
}: ProposalCardProps) {
  const evidence = proposalEvidenceRows({
    evidence: proposal.evidence,
    locale,
  })
  const hiddenEvidence = proposal.evidence.length - evidence.length
  const account = accounts.find((item) => item.id === proposal.draft.accountId)
  const pending = proposal.status === "PENDING"
  const hint = pending ? proposalReviewHint(proposal) : null
  const institutionName = proposal.draft.institution.name.trim()

  return (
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

      {proposal.productType === "ACCOUNT" ? (
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {proposal.draft.accountNumberProvided ? (
            <ShieldCheckIcon className="size-3.5 shrink-0" aria-hidden />
          ) : (
            <HashIcon className="size-3.5 shrink-0" aria-hidden />
          )}
          {proposal.draft.accountNumberProvided
            ? "Número completo guardado"
            : "Solo los últimos 4 dígitos"}
        </span>
      ) : (
        <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          <WalletIcon className="size-3.5 shrink-0" aria-hidden />
          {account ? (
            <AccountProductRow
              account={account}
              display={display}
              variant="inline"
            />
          ) : (
            <span className="truncate">
              {proposal.draft.accountId
                ? "Cuenta no disponible"
                : "Sin cuenta asociada"}
            </span>
          )}
        </span>
      )}

      <CardFooter className="flex-col items-stretch gap-1 border-t border-border/60 px-0 pt-2">
        <span className="text-xs text-muted-foreground">
          {countLabel(proposal.evidence.length, "message")}
        </span>
        <ul className="flex flex-col gap-1">
          {evidence.map((row) => (
            <li
              key={row.messageId}
              className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground"
            >
              <MailIcon className="size-3.5 shrink-0" aria-hidden />
              <span className="min-w-0 flex-1 truncate">{row.subject}</span>
              <span className="max-w-[45%] shrink-0 truncate">
                {row.fromDomain} · {row.dateLabel}
              </span>
            </li>
          ))}
        </ul>
        {hiddenEvidence > 0 ? (
          <span className="text-xs text-muted-foreground">
            +{countLabel(hiddenEvidence, "message")} más
          </span>
        ) : null}
      </CardFooter>

      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}

      {pending ? (
        <div className="flex items-center gap-2">
          {reviewHref ? (
            <Link
              href={reviewHref}
              className={cn(buttonVariants({ className: "relative flex-1" }))}
            >
              <ArrowRightIcon className="size-4 shrink-0" aria-hidden />
              Revisar y aprobar
              <LinkPendingOverlay />
            </Link>
          ) : (
            <Button
              type="button"
              className="flex-1"
              onClick={() => onReview?.()}
            >
              <ArrowRightIcon className="size-4 shrink-0" aria-hidden />
              Revisar y aprobar
            </Button>
          )}
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label="Descartar propuesta"
            disabled={discarding}
            onClick={onDiscard}
          >
            {discarding ? (
              <Spinner className="size-4" />
            ) : (
              <XIcon className="size-4 shrink-0" aria-hidden />
            )}
          </Button>
        </div>
      ) : null}
    </Card>
  )
}
