"use client"

import { useState } from "react"

import { resolveImportReviewPlan } from "@/src/modules/finance/imports-review/lib/import-review-actions"
import { buildImportReviewPlanBody } from "@/src/modules/finance/imports-review/lib/import-review-resolve-body"
import {
  importReviewInitialDate,
  type ImportReviewPendingFailure,
} from "@/src/modules/finance/imports-review/lib/import-review-view"
import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import type {
  FinanceTransaction,
  ImportReviewItem,
} from "@/src/modules/finance/shared/types/entities.types"
import { usePicker } from "@/src/shared/hooks/use-picker"
import { useUserTimeZone } from "@/src/modules/settings/hooks/use-user-time-zone"

export type ImportReviewPicker =
  "none" | "destination" | "card" | "account" | "original"

export function useImportReviewSelection(item: ImportReviewItem) {
  const timeZone = useUserTimeZone()
  const institutionsQuery = useInstitutions(true)
  const accountsQuery = useAccounts(true)
  const cardsQuery = useCards(true)
  const categoriesQuery = useCategories(true)
  const picker = usePicker<ImportReviewPicker>("none")
  const [pendingFailure, setPendingFailure] =
    useState<ImportReviewPendingFailure | null>(null)
  const [date, setDate] = useState(() =>
    importReviewInitialDate(item.candidate)
  )
  const [destination, setDestination] = useState("")
  const [card, setCard] = useState("")
  const [account, setAccount] = useState("")
  const [originalTransaction, setOriginalTransaction] =
    useState<FinanceTransaction | null>(null)
  const [discardOpen, setDiscardOpen] = useState(false)
  const [discardReason, setDiscardReason] = useState("")

  const effectiveReason = pendingFailure
    ? pendingFailure.reason
    : item.reviewReason
  const plan = resolveImportReviewPlan(effectiveReason)
  const selection = {
    date,
    destination,
    card,
    account,
    originalTransactionId: originalTransaction?.id ?? "",
  }
  const primaryBody = buildImportReviewPlanBody(plan, selection, timeZone)

  function selectDestination(value: string) {
    setDestination(value)
    const target = splitLedgerTarget(value)
    if (target.cardId) {
      setCard(value)
    }
    if (target.accountId) {
      setAccount(value)
    }
  }

  function selectCard(value: string) {
    setCard(value)
    const target = splitLedgerTarget(value)
    if (target.cardId) {
      setDestination(value)
    }
  }

  function selectAccount(value: string) {
    setAccount(value)
    const target = splitLedgerTarget(value)
    if (target.accountId) {
      setDestination(value)
    }
  }

  return {
    plan,
    effectiveReason,
    pendingFailure,
    primaryBody,
    date,
    destination,
    card,
    account,
    originalTransaction,
    accounts: accountsQuery.data ?? [],
    cards: cardsQuery.data ?? [],
    institutions: institutionsQuery.data ?? [],
    categories: categoriesQuery.data ?? [],
    picker,
    discardOpen,
    discardReason,
    setDate,
    setPendingFailure,
    setDiscardOpen,
    setDiscardReason,
    selectDestination,
    selectCard,
    selectAccount,
    selectOriginal: setOriginalTransaction,
  }
}
