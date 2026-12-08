"use client"

import { RepeatIcon } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"

type SubscriptionsListEmptyProps = {
  hasFilters: boolean
}

export function SubscriptionsListEmpty({
  hasFilters,
}: SubscriptionsListEmptyProps) {
  return (
    <Empty className="py-8">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <RepeatIcon />
        </EmptyMedia>
        <EmptyTitle>
          {hasFilters ? "Ningún resultado" : "Sin suscripciones"}
        </EmptyTitle>
        <EmptyDescription>
          {hasFilters
            ? "Ninguna suscripción cumple estos filtros."
            : "Crea una a mano o confirma un cobro detectado."}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
