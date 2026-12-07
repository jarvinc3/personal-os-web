"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"

import { brandPreviewUrl } from "@/src/modules/finance/shared/components/brand-logo"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import { useFinanceAmountEntry } from "@/src/modules/finance/shared/hooks/money/use-finance-amount-entry"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import {
  encodeLedgerTarget,
  splitLedgerTarget,
} from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSubscription } from "@/src/modules/finance/shared/types/entities.types"
import {
  hasPaymentMethodTarget,
  subscriptionFormSchema,
  type SubscriptionDraft,
  toSubscriptionFormValues,
  type SubscriptionFormValues,
} from "@/src/modules/finance/subscriptions/lib/subscription-form"
import { usePicker } from "@/src/shared/hooks/use-picker"

export function useSubscriptionSheetForm({
  open,
  onOpenChange,
  subscription,
  draft,
  display,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  subscription: FinanceSubscription | null
  draft: SubscriptionDraft | undefined
  display: FinanceMoneyDisplay
}) {
  const accountsQuery = useAccounts(open)
  const cardsQuery = useCards(open)
  const institutionsQuery = useInstitutions(open)
  const categoriesQuery = useCategories(open)
  const accounts = accountsQuery.data ?? []
  const cards = cardsQuery.data ?? []
  const institutions = institutionsQuery.data ?? []
  const categories = categoriesQuery.data ?? []
  const { amountEntry, setAmountEntry } = useFinanceAmountEntry()
  const { picker, openPicker, closeHandlerFor } = usePicker<
    "none" | "currency" | "destination" | "category"
  >("none")

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = useForm<SubscriptionFormValues>({
    resolver: zodResolver(subscriptionFormSchema),
    defaultValues: toSubscriptionFormValues(subscription, {
      defaultCurrency: display.currency,
      draft,
    }),
  })

  const { requestOpenChange, discardChangesDialog } = useDiscardChanges({
    isDirty,
    onOpenChange,
  })

  useEffect(() => {
    if (open) {
      reset(
        toSubscriptionFormValues(subscription, {
          defaultCurrency: display.currency,
          draft,
        })
      )
    }
  }, [open, subscription, draft, display.currency, reset])

  const currency = useWatch({ control, name: "currency" })
  const name = useWatch({ control, name: "name" })
  const domain = useWatch({ control, name: "domain" })
  const cardId = useWatch({ control, name: "cardId" })
  const accountId = useWatch({ control, name: "accountId" })
  const categoryId = useWatch({ control, name: "categoryId" })
  const category = categories.find((item) => item.id === categoryId) ?? null
  const destination =
    cardId !== CATALOG_NONE
      ? encodeLedgerTarget("card", cardId)
      : accountId !== CATALOG_NONE
        ? encodeLedgerTarget("account", accountId)
        : CATALOG_NONE
  const logoUrl =
    brandPreviewUrl(domain) ??
    (subscription?.domain === domain ? subscription?.logoUrl : null)

  function selectDestination(next: string) {
    const target = splitLedgerTarget(next)
    setValue("cardId", target.cardId ?? CATALOG_NONE, { shouldDirty: true })
    setValue("accountId", target.accountId ?? CATALOG_NONE, {
      shouldDirty: true,
    })
  }

  return {
    accounts,
    cards,
    institutions,
    categories,
    control,
    errors,
    handleSubmit,
    setValue,
    currency,
    name,
    domain,
    category,
    destination,
    logoUrl,
    isEdit: Boolean(subscription),
    hasPaymentMethod: hasPaymentMethodTarget({ cardId, accountId }),
    amountEntry,
    setAmountEntry,
    picker,
    openPicker,
    closeHandlerFor,
    requestOpenChange,
    discardChangesDialog,
    selectDestination,
  }
}
