"use client"

import { SearchIcon } from "lucide-react"

import type { FinanceSubscriptionStatus } from "@/src/modules/finance/shared/types/entities.types"
import {
  SUBSCRIPTION_FREQUENCY_LABEL,
  type SubscriptionFilters,
} from "@/src/modules/finance/subscriptions/lib/subscription-filters"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"

const STATUS_OPTIONS: {
  value: "ALL" | FinanceSubscriptionStatus
  label: string
}[] = [
  { value: "ALL", label: "Todas" },
  { value: "ACTIVE", label: "Activas" },
  { value: "PAUSED", label: "Pausadas" },
  { value: "CANCELLED", label: "Canceladas" },
]

const FREQUENCY_OPTIONS: {
  value: SubscriptionFilters["frequency"]
  label: string
}[] = [
  { value: "ALL", label: "Todas" },
  { value: "MONTHLY", label: SUBSCRIPTION_FREQUENCY_LABEL.MONTHLY },
  { value: "YEARLY", label: SUBSCRIPTION_FREQUENCY_LABEL.YEARLY },
  { value: "OTHER", label: SUBSCRIPTION_FREQUENCY_LABEL.OTHER },
]

type SubscriptionFiltersFieldsProps = {
  filters: SubscriptionFilters
  onChange: (next: SubscriptionFilters) => void
}

export function SubscriptionFiltersFields({
  filters,
  onChange,
}: SubscriptionFiltersFieldsProps) {
  return (
    <>
      <Field className="gap-0.5">
        <FieldLabel
          htmlFor="subscription-search"
          className="pl-2 text-sm text-muted-foreground"
        >
          Buscar
        </FieldLabel>
        <InputGroup className="h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <SearchIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            id="subscription-search"
            type="search"
            value={filters.q}
            onChange={(event) =>
              onChange({ ...filters, q: event.target.value })
            }
            placeholder="Buscar suscripción"
          />
        </InputGroup>
      </Field>
      <Field className="gap-1">
        <FieldLabel>Estado</FieldLabel>
        <ToggleGroup
          value={[filters.status]}
          onValueChange={(next) => {
            if (next.length > 0) {
              onChange({ ...filters, status: next[0] })
            }
          }}
          variant="outline"
          size="sm"
          aria-label="Estado"
          className="w-full"
        >
          {STATUS_OPTIONS.map((option) => (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              className="h-11 flex-1 rounded-full text-base"
            >
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>
      <Field className="gap-1">
        <FieldLabel>Frecuencia</FieldLabel>
        <ToggleGroup
          value={[filters.frequency]}
          onValueChange={(next) => {
            if (next.length > 0) {
              onChange({ ...filters, frequency: next[0] })
            }
          }}
          variant="outline"
          size="sm"
          aria-label="Frecuencia"
          className="w-full"
        >
          {FREQUENCY_OPTIONS.map((option) => (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              className="h-11 flex-1 rounded-full text-base"
            >
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>
    </>
  )
}
