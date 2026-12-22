"use client"

import { useState } from "react"

import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceLedgerEntryStatus } from "@/src/modules/finance/shared/types/entities.types"
import type {
  FinanceReceivable,
  FinanceSavingsGoal,
} from "@/src/modules/finance/shared/types/entities.types"
import type { MovementType } from "@/src/modules/finance/transactions/lib/transaction/transaction-form-values"
import {
  isPlanningSelectionCompatible,
  planningCompatibility,
  planningSelectionFromTarget,
  type PlanningInstallmentCandidate,
  type PlanningLinkSelection,
  type PlanningTarget,
} from "@/src/modules/finance/transactions/lib/transaction/planning/planning-link-compatibility"

export type TransactionPlanningState = {
  selected: PlanningTarget | null
  targets: readonly PlanningTarget[]
  canOpen: boolean
  isSelectionCompatible: boolean
  link: PlanningLinkSelection | null
  reason: string | null
  select: (target: PlanningTarget) => void
  clear: () => void
}

export function useTransactionPlanning({
  isEdit,
  type,
  destination,
  currency,
  amount,
  status,
  installments,
  goals,
  receivables,
}: {
  isEdit: boolean
  type: MovementType
  destination: string
  currency: string
  amount: string
  status: FinanceLedgerEntryStatus
  installments: readonly PlanningInstallmentCandidate[]
  goals: readonly FinanceSavingsGoal[]
  receivables: readonly FinanceReceivable[]
}): TransactionPlanningState {
  const [selectedTarget, setSelectedTarget] = useState<PlanningTarget | null>(
    null
  )
  const target = splitLedgerTarget(destination)
  const compatibility = planningCompatibility({
    type,
    accountId: target.accountId ?? null,
    cardId: target.cardId ?? null,
    currency,
    amount,
    status,
    installments,
    goals,
    receivables,
  })
  const selected = isEdit ? null : selectedTarget
  const link = selected ? planningSelectionFromTarget(selected) : null
  const isSelectionCompatible =
    link === null
      ? true
      : isPlanningSelectionCompatible(link, compatibility.targets)

  return {
    selected,
    targets: compatibility.targets,
    canOpen: compatibility.isEligible && compatibility.targets.length > 0,
    isSelectionCompatible,
    link,
    reason: compatibility.reason,
    select: (next) => setSelectedTarget(next),
    clear: () => setSelectedTarget(null),
  }
}
