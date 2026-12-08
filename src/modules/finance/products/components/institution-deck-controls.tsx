"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { institutionCardName } from "@/src/modules/finance/products/lib/institution-card"
import type { InstitutionStackItem } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import { stackItemKey } from "@/src/modules/finance/shared/lib/instruments/wallet/wallet-front-persistence"
import { Button } from "@/src/shared/components/ui/button"
import { cn } from "@/src/shared/lib/utils"

type InstitutionDeckControlsProps = {
  items: readonly InstitutionStackItem[]
  frontIndex: number
  onCycle: (delta: number) => void
  onSelectIndex: (index: number) => void
}

export function InstitutionDeckControls({
  items,
  frontIndex,
  onCycle,
  onSelectIndex,
}: InstitutionDeckControlsProps) {
  return (
    <div className="flex flex-col items-center gap-2 px-2">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Institución anterior"
          onClick={() => onCycle(-1)}
        >
          <ChevronLeftIcon />
        </Button>
        <div className="flex items-center gap-1.5">
          {items.map((item, index) => {
            const isFront = index === frontIndex
            return (
              <button
                key={stackItemKey(item)}
                type="button"
                aria-label={institutionCardName(item)}
                aria-current={isFront ? "true" : undefined}
                className={cn(
                  "size-2 rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  isFront ? "bg-foreground" : "bg-muted-foreground/40"
                )}
                onClick={() => onSelectIndex(index)}
              />
            )
          })}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Siguiente institución"
          onClick={() => onCycle(1)}
        >
          <ChevronRightIcon />
        </Button>
      </div>
    </div>
  )
}
