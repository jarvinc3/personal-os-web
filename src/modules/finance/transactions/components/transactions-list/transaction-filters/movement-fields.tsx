"use client"

import {
  ListFilterIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  StoreIcon,
  TagIcon,
} from "lucide-react"

import type { TransactionFilterDraft } from "@/src/modules/finance/shared/lib/ledger/transactions/transaction-filters"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

import { FilterSelect } from "./filter-select"
import {
  STATUS_OPTIONS,
  TYPE_OPTIONS,
  type FilterOption,
} from "./filter-options"

export function TransactionFilterMovementFields({
  draft,
  categoryOptions,
  merchantOptions,
  merchantSearch,
  onMerchantSearchChange,
  onPatch,
}: {
  draft: TransactionFilterDraft
  categoryOptions: readonly FilterOption[]
  merchantOptions: readonly FilterOption[]
  merchantSearch: string
  onMerchantSearchChange: (value: string) => void
  onPatch: (patch: Partial<TransactionFilterDraft>) => void
}) {
  function changeType(value: string) {
    const option = TYPE_OPTIONS.find((item) => item.value === value)
    if (option) {
      onPatch({ type: option.value })
    }
  }

  function changeStatus(value: string) {
    const option = STATUS_OPTIONS.find((item) => item.value === value)
    if (option) {
      onPatch({ status: option.value })
    }
  }

  return (
    <SummarySection title="Movimiento" icon={SlidersHorizontalIcon}>
      <FilterSelect
        id="transaction-filter-type"
        label="Tipo"
        icon={SlidersHorizontalIcon}
        value={draft.type}
        options={TYPE_OPTIONS}
        onChange={changeType}
      />
      <FilterSelect
        id="transaction-filter-status"
        label="Estado"
        icon={ListFilterIcon}
        value={draft.status}
        options={STATUS_OPTIONS}
        onChange={changeStatus}
      />
      <FilterSelect
        id="transaction-filter-category"
        label="Categoría"
        icon={TagIcon}
        value={draft.categoryId}
        options={categoryOptions}
        onChange={(categoryId) => onPatch({ categoryId })}
      />
      <Field className="gap-1">
        <FieldLabel
          htmlFor="transaction-filter-merchant-search"
          className="text-sm text-muted-foreground"
        >
          Buscar comercio
        </FieldLabel>
        <InputGroup className="h-11 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <SearchIcon className="text-muted-foreground" aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            id="transaction-filter-merchant-search"
            type="search"
            value={merchantSearch}
            onChange={(event) => onMerchantSearchChange(event.target.value)}
            autoComplete="off"
          />
        </InputGroup>
      </Field>
      <FilterSelect
        id="transaction-filter-merchant"
        label="Comercio u origen"
        icon={StoreIcon}
        value={draft.merchantId}
        options={merchantOptions}
        onChange={(merchantId) => onPatch({ merchantId })}
      />
    </SummarySection>
  )
}
