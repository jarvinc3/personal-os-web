"use client"

import { MailIcon } from "lucide-react"

import { proposalEvidenceRows } from "@/src/modules/finance/product-proposals/lib/proposal-view"
import { countLabel } from "@/src/modules/finance/shared/lib/catalog/count-label"
import type { EmailProductProposal } from "@/src/modules/finance/shared/types/entities.types"
import { CardFooter } from "@/src/shared/components/ui/card"

type ProposalCardEvidenceProps = {
  proposal: EmailProductProposal
  locale: string
}

export function ProposalCardEvidence({
  proposal,
  locale,
}: ProposalCardEvidenceProps) {
  const evidence = proposalEvidenceRows({
    evidence: proposal.evidence,
    locale,
  })
  const hiddenEvidence = proposal.evidence.length - evidence.length

  return (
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
  )
}
