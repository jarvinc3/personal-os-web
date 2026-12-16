"use client"

import { InstitutionDeck } from "@/src/modules/finance/products/components/institution-deck"
import { InstitutionDeckControls } from "@/src/modules/finance/products/components/institution-deck-controls"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { RowContextAction } from "@/src/shared/components/lists/row-context-menu"
import type { InstitutionStackItem } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import {
  cycleOffsetForFrontKey,
  readFrontItemKey,
  stackItemKey,
  writeFrontItemKey,
} from "@/src/modules/finance/shared/lib/instruments/wallet/wallet-front-persistence"
import {
  walletFrontIndex,
  walletWrapDirection,
} from "@/src/modules/finance/shared/lib/instruments/wallet/wallet-stack"
import { cn } from "@/src/shared/lib/utils"
import { useState } from "react"

type InstitutionSwapStackProps = {
  items: InstitutionStackItem[]
  display: FinanceMoneyDisplay
  /** Deployed row of cards; `false` keeps the stack. */
  deployed: boolean
  onSelect: (item: InstitutionStackItem) => void
  rowActionsForItem?: (
    item: InstitutionStackItem
  ) => readonly RowContextAction[]
  className?: string
}

function initialCycleOffset(items: InstitutionStackItem[]): number {
  return cycleOffsetForFrontKey(items, readFrontItemKey())
}

export function InstitutionSwapStack({
  items,
  display,
  deployed,
  onSelect,
  rowActionsForItem,
  className,
}: InstitutionSwapStackProps) {
  const [cycleOffset, setCycleOffset] = useState(() =>
    initialCycleOffset(items)
  )
  const [bouncing, setBouncing] = useState(false)
  const itemsSignature = items.map((item) => stackItemKey(item)).join("\0")
  const [syncedSignature, setSyncedSignature] = useState(itemsSignature)
  if (items.length > 0 && syncedSignature !== itemsSignature) {
    setSyncedSignature(itemsSignature)
    const key = readFrontItemKey()
    const next = cycleOffsetForFrontKey(items, key)
    setCycleOffset(next)
    const front = items[next]
    if (front && (!key || stackItemKey(front) !== key)) {
      writeFrontItemKey(stackItemKey(front))
    }
  }

  if (items.length === 0) {
    return null
  }

  const frontIndex = walletFrontIndex(cycleOffset, items.length)
  const showCycleChrome = items.length > 1

  function persistFront(nextOffset: number) {
    const nextFront = items[walletFrontIndex(nextOffset, items.length)]
    if (nextFront) {
      writeFrontItemKey(stackItemKey(nextFront))
    }
  }

  function cycleBy(delta: number) {
    const next = cycleOffset + delta
    // Only the step that crosses an end of the ring bounces.
    setBouncing(walletWrapDirection(cycleOffset, delta, items.length) !== null)
    setCycleOffset(next)
    persistFront(next)
  }

  function showItemAt(index: number) {
    setBouncing(false)
    setCycleOffset(index)
    persistFront(index)
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <InstitutionDeck
        items={items}
        display={display}
        cycleOffset={cycleOffset}
        deployed={deployed}
        bouncing={bouncing}
        onCycle={cycleBy}
        onSelect={onSelect}
        rowActionsForItem={rowActionsForItem}
      />

      {showCycleChrome ? (
        <InstitutionDeckControls
          items={items}
          frontIndex={frontIndex}
          onCycle={cycleBy}
          onSelectIndex={showItemAt}
        />
      ) : null}
    </div>
  )
}
