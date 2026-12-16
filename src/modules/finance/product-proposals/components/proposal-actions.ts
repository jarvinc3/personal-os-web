import { ArrowRightIcon, XIcon } from "lucide-react"

import type { EmailProductProposal } from "@/src/modules/finance/shared/types/entities.types"
import type { RowAction } from "@/src/shared/components/lists/row-actions"

type ProposalActionsInput = {
  proposal: EmailProductProposal
  discarding: boolean
  onReview: () => void
  onDiscard: () => void
}

/** Las acciones de una propuesta pendiente; las demás solo son historial. */
export function buildProposalActions({
  proposal,
  discarding,
  onReview,
  onDiscard,
}: ProposalActionsInput): RowAction[] {
  if (proposal.status !== "PENDING") {
    return []
  }

  return [
    {
      id: "review",
      label: "Revisar",
      icon: ArrowRightIcon,
      disabled: discarding,
      quickAction: true,
      onSelect: onReview,
    },
    {
      id: "discard",
      label: "Descartar",
      icon: XIcon,
      destructive: true,
      disabled: discarding,
      quickAction: true,
      onSelect: onDiscard,
    },
  ]
}
