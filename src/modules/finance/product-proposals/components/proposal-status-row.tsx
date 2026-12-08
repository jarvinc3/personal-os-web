"use client"

import { ChevronRightIcon, ListFilterIcon } from "lucide-react"

import { PROPOSAL_STATUS_LABEL } from "@/src/modules/finance/product-proposals/lib/proposal-status"
import type { EmailProductProposalStatus } from "@/src/modules/finance/shared/types/entities.types"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"

type ProposalStatusRowProps = {
  status: EmailProductProposalStatus
  onOpen: () => void
}

export function ProposalStatusRow({ status, onOpen }: ProposalStatusRowProps) {
  return (
    <Item
      variant="default"
      className={"px-3"}
      render={<button type="button" onClick={onOpen} />}
    >
      <ItemMedia variant="icon">
        <ListFilterIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{"Estado"}</ItemTitle>
        <ItemDescription className="truncate text-xs">
          {"Filtra las propuestas"}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <span className="text-sm font-semibold tabular-nums">
          {PROPOSAL_STATUS_LABEL[status]}
        </span>
        <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
      </ItemActions>
    </Item>
  )
}
