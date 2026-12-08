"use client"

import { HandshakeIcon } from "lucide-react"

import { ReceivableCard } from "@/src/modules/finance/receivables/components/receivable-card"
import {
  publicShareCountCaption,
  type PublicReceivableShareItem,
} from "@/src/modules/finance/receivables/lib/public-receivable-share"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"

type PublicShareItemsProps = {
  items: readonly PublicReceivableShareItem[]
  display: FinanceMoneyDisplay
  onOpen: (ref: string) => void
}

export function PublicShareItems({
  items,
  display,
  onOpen,
}: PublicShareItemsProps) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-row items-center justify-between gap-2 px-1">
        <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Detalle
        </h2>
        <span className="text-sm text-muted-foreground">
          {publicShareCountCaption(items.length)}
        </span>
      </div>
      {items.length === 0 ? (
        <Empty className="py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HandshakeIcon />
            </EmptyMedia>
            <EmptyTitle>No hay cobros por ver</EmptyTitle>
            <EmptyDescription>
              Quien te compartió el link los canceló o los dejó sin efecto.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((item) => (
            <ReceivableCard
              key={item.ref}
              source={{ kind: "shared", item }}
              display={display}
              onPress={() => onOpen(item.ref)}
            />
          ))}
        </div>
      )}
    </section>
  )
}
