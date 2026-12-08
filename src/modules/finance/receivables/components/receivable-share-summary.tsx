"use client"

import { HandshakeIcon } from "lucide-react"

import type { ShareSummaryLine } from "@/src/modules/finance/receivables/lib/receivable-share"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"

type ReceivableShareSummaryProps = {
  lines: ShareSummaryLine[]
  pendingLabel: string
  isEmpty: boolean
}

export function ReceivableShareSummary({
  lines,
  pendingLabel,
  isEmpty,
}: ReceivableShareSummaryProps) {
  return (
    <SummarySection title="Cobros" icon={HandshakeIcon}>
      {lines.map((line, index) => (
        <Item
          key={line.id}
          variant="plain"
          className={cn(
            "px-2",
            index !== lines.length - 1 && "border-b border-border/60"
          )}
        >
          <ItemContent>
            <ItemTitle>{line.concept}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <span className="text-sm font-semibold tabular-nums">
              {line.pendingLabel}
            </span>
          </ItemActions>
        </Item>
      ))}
      <div className="flex items-end justify-between gap-3 border-t border-border/60 px-2 pt-2">
        <span className="text-sm font-medium text-muted-foreground">
          Total pendiente
        </span>
        <span className="text-lg font-bold tabular-nums">{pendingLabel}</span>
      </div>
      {isEmpty ? (
        <p className="px-2 text-xs text-muted-foreground">
          Elige al menos un cobro para generar el link.
        </p>
      ) : null}
    </SummarySection>
  )
}
