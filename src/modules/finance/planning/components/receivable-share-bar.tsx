"use client"

import { Share2Icon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import {
  ButtonGroup,
  ButtonGroupText,
} from "@/src/shared/components/ui/button-group"

type ReceivableShareBarProps = {
  pendingLabel: string
  disabled: boolean
  onShare: () => void
}

/** Selection footer of the cobros list: what is pending, and share it. */
export function ReceivableShareBar({
  pendingLabel,
  disabled,
  onShare,
}: ReceivableShareBarProps) {
  return (
    <ButtonGroup className="sticky bottom-0 z-30 w-full rounded-2xl shadow-lg">
      <ButtonGroupText className="h-auto min-w-0 flex-1 flex-col items-start gap-0 px-3 py-2">
        <span className="text-[11px] tracking-wide text-muted-foreground uppercase">
          Pendiente
        </span>
        <span className="w-full truncate text-xl font-bold text-foreground tabular-nums">
          {pendingLabel}
        </span>
      </ButtonGroupText>
      <Button
        type="button"
        className="h-auto shrink-0 px-4"
        disabled={disabled}
        onClick={onShare}
      >
        <Share2Icon aria-hidden="true" />
        Compartir
      </Button>
    </ButtonGroup>
  )
}
