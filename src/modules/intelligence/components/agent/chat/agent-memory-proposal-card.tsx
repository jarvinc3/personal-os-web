"use client"

import {
  AlertCircleIcon,
  BrainCircuitIcon,
  CheckIcon,
  SaveIcon,
  XIcon,
} from "lucide-react"
import { useState } from "react"

import {
  useConfirmAgentMemory,
  useDiscardAgentMemory,
} from "@/src/modules/intelligence/hooks/memories/use-agent-memories"
import { agentMemoryErrorMessage } from "@/src/modules/intelligence/lib/memories/agent-memories"
import {
  agentMemoryProposalBadge,
  agentMemoryProposalNotice,
  agentMemoryProposalShowsDecision,
  type AgentMemoryProposalState,
} from "@/src/modules/intelligence/lib/memories/agent-memory-proposal"
import type { AgentMemoryProposal } from "@/src/modules/intelligence/types/memories.types"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { cn } from "@/src/shared/lib/utils"

type AgentMemoryProposalCardProps = {
  proposal: AgentMemoryProposal
}

export function AgentMemoryProposalCard({
  proposal,
}: AgentMemoryProposalCardProps) {
  const confirmMemory = useConfirmAgentMemory()
  const discardMemory = useDiscardAgentMemory()
  const [state, setState] = useState<AgentMemoryProposalState>("pending")
  const [failure, setFailure] = useState<string | null>(null)

  const badge = agentMemoryProposalBadge(state)
  const notice = agentMemoryProposalNotice({ state, failure })
  const isBusy = state === "saving"

  const handleSave = async () => {
    setFailure(null)
    setState("saving")

    try {
      await confirmMemory.mutateAsync(proposal.id)
      setState("saved")
    } catch (error) {
      setFailure(agentMemoryErrorMessage(error))
      setState("failed")
    }
  }

  const handleDiscard = async () => {
    setFailure(null)
    setState("saving")

    try {
      await discardMemory.mutateAsync(proposal.id)
      setState("discarded")
    } catch (error) {
      setFailure(agentMemoryErrorMessage(error))
      setState("failed")
    }
  }

  return (
    <Item
      variant="outline"
      className="flex-col items-stretch gap-2.5 rounded-2xl bg-card/90 p-3 shadow-sm"
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <ItemMedia
          variant="icon"
          className="size-8 bg-success/10 text-success group-data-[size=sm]/item:size-8"
        >
          <BrainCircuitIcon aria-hidden />
        </ItemMedia>
        <ItemContent className="gap-0.5">
          <ItemTitle className="text-[13.5px]">Dato para recordar</ItemTitle>
          <ItemDescription className="text-[11.5px]">
            Propuesta del agente
          </ItemDescription>
        </ItemContent>
        {badge ? <Badge variant={badge.variant}>{badge.label}</Badge> : null}
      </div>

      <p className="text-[13.5px] leading-relaxed break-words text-foreground">
        «{proposal.content}»
      </p>

      {notice ? (
        <p
          role="status"
          className={cn(
            "flex items-start gap-1.5 text-xs leading-relaxed",
            state === "failed" ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {state === "failed" ? (
            <AlertCircleIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          ) : state === "saved" ? (
            <CheckIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          ) : (
            <XIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          )}
          {notice}
        </p>
      ) : null}

      {agentMemoryProposalShowsDecision(state) ? (
        <ItemActions className="flex-col items-stretch gap-2">
          <Button
            type="button"
            className="w-full bg-foreground text-background hover:bg-foreground/90"
            disabled={isBusy}
            onClick={() => void handleSave()}
          >
            {isBusy ? <Spinner data-icon="inline-start" /> : <SaveIcon />}
            {isBusy ? "Guardando…" : "Guardar"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={isBusy}
            onClick={() => void handleDiscard()}
          >
            <XIcon />
            Descartar
          </Button>
        </ItemActions>
      ) : null}
    </Item>
  )
}
