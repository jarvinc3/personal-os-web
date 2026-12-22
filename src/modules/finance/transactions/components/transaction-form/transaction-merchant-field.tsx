"use client"

import { ChevronDownIcon, HandCoinsIcon, StoreIcon } from "lucide-react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import {
  MerchantCard,
  type MerchantCardCategory,
  type MerchantCardSource,
} from "@/src/modules/finance/merchants"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCategory,
  FinanceMerchant,
} from "@/src/modules/finance/shared/types/entities.types"
import type { TransactionFormValues } from "@/src/modules/finance/transactions/lib/transaction/transaction-form"
import type { MovementType } from "@/src/modules/finance/transactions/lib/transaction/transaction-form-values"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

type TransactionMerchantFieldProps = {
  control: Control<TransactionFormValues>
  errors: FieldErrors<TransactionFormValues>
  type: MovementType
  display: FinanceMoneyDisplay
  categories: FinanceCategory[]
  selectedMerchant: FinanceMerchant | null
  fallbackName: string | null
  fallbackLogoUrl: string | null
  onOpenPicker: () => void
}

function resolveMerchantCardView({
  selectedMerchant,
  merchantName,
  fallbackName,
  fallbackLogoUrl,
  categories,
}: {
  selectedMerchant: FinanceMerchant | null
  merchantName: string
  fallbackName: string | null
  fallbackLogoUrl: string | null
  categories: FinanceCategory[]
}): {
  merchant: MerchantCardSource | null
  category: MerchantCardCategory | null
} {
  if (!selectedMerchant) {
    const typedName = merchantName.trim()
    if (!typedName) {
      return { merchant: null, category: null }
    }
    return {
      merchant: {
        name: fallbackName?.trim() || typedName,
        logoUrl: fallbackLogoUrl,
      },
      category: null,
    }
  }
  const categoryId = selectedMerchant.categoryId
  if (!categoryId) {
    return { merchant: selectedMerchant, category: null }
  }
  return {
    merchant: selectedMerchant,
    category: categories.find((item) => item.id === categoryId) ?? null,
  }
}

export function TransactionMerchantField({
  control,
  errors,
  type,
  display,
  categories,
  selectedMerchant,
  fallbackName,
  fallbackLogoUrl,
  onOpenPicker,
}: TransactionMerchantFieldProps) {
  const isIncome = type === "CREDIT"
  const label = isIncome ? "Origen" : "Comercio"
  const placeholder = isIncome ? "Elegir origen" : "Elegir comercio"
  const Icon = isIncome ? HandCoinsIcon : StoreIcon

  return (
    <Controller
      control={control}
      name="merchant"
      render={({ field }) => {
        const cardView = resolveMerchantCardView({
          selectedMerchant,
          merchantName: field.value,
          fallbackName,
          fallbackLogoUrl,
          categories,
        })
        return (
          <Field
            data-invalid={errors.merchant ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel className="text-sm text-muted-foreground">
              {label}
            </FieldLabel>
            {cardView.merchant ? (
              <MerchantCard
                merchant={cardView.merchant}
                category={cardView.category}
                display={display}
                variant="compact"
                onPress={onOpenPicker}
              />
            ) : (
              <Item
                render={<button type="button" onClick={onOpenPicker} />}
                className={cn("h-14 gap-3 bg-card px-3", PRESSABLE_CLASS)}
              >
                <ItemMedia className="text-muted-foreground">
                  <Icon className="size-4" aria-hidden="true" />
                </ItemMedia>
                <ItemContent className="min-w-0">
                  <ItemTitle className="w-full">{placeholder}</ItemTitle>
                </ItemContent>
                <ItemActions>
                  <ChevronDownIcon
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </ItemActions>
              </Item>
            )}
            {errors.merchant?.message ? (
              <FieldError>{errors.merchant.message}</FieldError>
            ) : null}
          </Field>
        )
      }}
    />
  )
}
