"use client"

import {
  ChevronDownIcon,
  ListFilterIcon,
  SlidersHorizontalIcon,
  StoreIcon,
} from "lucide-react"

import { CategoryTrigger } from "@/src/modules/finance/shared/components/pickers/category-trigger"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { TransactionFilterDraft } from "@/src/modules/finance/shared/lib/ledger/transactions/transaction-filters"
import type {
  FinanceCategory,
  FinanceMerchant,
} from "@/src/modules/finance/shared/types/entities.types"
import { MerchantCard } from "@/src/modules/finance/merchants"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

import { FilterSelect } from "./filter-select"
import { STATUS_OPTIONS, TYPE_OPTIONS } from "./filter-options"

function merchantPlaceholderFor(type: TransactionFilterDraft["type"]): string {
  if (type === "DEBIT") {
    return "Todos los comercios"
  }
  if (type === "CREDIT") {
    return "Todos los orígenes"
  }
  return "Todos los comercios y orígenes"
}

function MerchantFilterTrigger({
  merchant,
  placeholder,
  display,
  onClick,
}: {
  merchant: FinanceMerchant | null
  placeholder: string
  display: FinanceMoneyDisplay
  onClick: () => void
}) {
  if (merchant) {
    return (
      <MerchantCard
        merchant={merchant}
        display={display}
        variant="compact"
        onPress={onClick}
      />
    )
  }

  return (
    <Item
      render={<button type="button" onClick={onClick} />}
      className={cn("h-14 gap-3 bg-card px-3", PRESSABLE_CLASS)}
    >
      <ItemMedia className="text-muted-foreground">
        <StoreIcon className="size-4" aria-hidden />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full">{placeholder}</ItemTitle>
      </ItemContent>
      <ItemActions>
        <ChevronDownIcon
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
      </ItemActions>
    </Item>
  )
}

export function TransactionFilterMovementFields({
  draft,
  category,
  merchant,
  display,
  onOpenCategory,
  onOpenMerchant,
  onPatch,
}: {
  draft: TransactionFilterDraft
  category: FinanceCategory | null
  merchant: FinanceMerchant | null
  display: FinanceMoneyDisplay
  onOpenCategory: () => void
  onOpenMerchant: () => void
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
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Categoría
        </FieldLabel>
        <CategoryTrigger
          category={category}
          placeholder="Todas las categorías"
          onClick={onOpenCategory}
        />
      </Field>
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Comercio u origen
        </FieldLabel>
        <MerchantFilterTrigger
          merchant={merchant}
          placeholder={merchantPlaceholderFor(draft.type)}
          display={display}
          onClick={onOpenMerchant}
        />
      </Field>
    </SummarySection>
  )
}
