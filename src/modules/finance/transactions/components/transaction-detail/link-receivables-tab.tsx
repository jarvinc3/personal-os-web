"use client"

import { ReceivableCard } from "@/src/modules/finance/receivables"
import type { LinkReceivableTargets } from "@/src/modules/finance/transactions/components/transaction-detail/use-transaction-link-targets"

/** Pestaña de cobros abiertos para vincular el movimiento. */
export function LinkReceivablesTab({
  targets,
}: {
  targets: LinkReceivableTargets
}) {
  if (targets.receivables.length === 0) {
    return <p className="text-sm text-muted-foreground">Sin cobros abiertos.</p>
  }

  return (
    <div className="flex flex-col gap-2">
      {targets.receivables.map((receivable) => (
        <ReceivableCard
          key={receivable.id}
          source={{ kind: "receivable", receivable }}
          display={targets.display}
          variant="compact"
          onPress={() =>
            targets.onSelect({
              kind: "RECEIVABLE_PAYMENT",
              receivableId: receivable.id,
            })
          }
        />
      ))}
    </div>
  )
}
