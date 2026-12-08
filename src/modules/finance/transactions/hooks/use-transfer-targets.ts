"use client"

import { useEffect, useMemo } from "react"
import type { UseFormGetValues, UseFormSetValue } from "react-hook-form"

import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import {
  buildDestinationPickerGroups,
  ledgerTargetsFromGroups,
} from "@/src/modules/finance/shared/lib/accounts/destination-picker"
import {
  encodeLedgerTarget,
  splitLedgerTarget,
} from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import type { TransferFormValues } from "@/src/modules/finance/transactions/lib/transfer/transfer-form"

type TransferTargetsInput = {
  enabled: boolean
  defaultAccountId: string | null
  getValues: UseFormGetValues<TransferFormValues>
  setValue: UseFormSetValue<TransferFormValues>
}

export function useTransferTargets({
  enabled,
  defaultAccountId,
  getValues,
  setValue,
}: TransferTargetsInput) {
  const accountsQuery = useAccounts(enabled)
  const cardsQuery = useCards(enabled)
  const institutionsQuery = useInstitutions(enabled)
  const accounts = useMemo(() => accountsQuery.data ?? [], [accountsQuery.data])
  const cards = useMemo(() => cardsQuery.data ?? [], [cardsQuery.data])
  const institutions = useMemo(
    () => institutionsQuery.data ?? [],
    [institutionsQuery.data]
  )
  const groups = useMemo(
    () => buildDestinationPickerGroups({ institutions, accounts, cards }),
    [institutions, accounts, cards]
  )
  const canTransfer =
    accounts.length >= 1 && accounts.length + cards.length >= 2
  const targetsReady =
    accountsQuery.isSuccess &&
    cardsQuery.isSuccess &&
    institutionsQuery.isSuccess

  useEffect(() => {
    if (!targetsReady) {
      return
    }
    const targets = ledgerTargetsFromGroups(groups)
    const accountTargets = accounts.map((account) =>
      encodeLedgerTarget("account", account.id)
    )
    const currentFrom = getValues("fromTarget")
    if (!splitLedgerTarget(currentFrom).accountId) {
      const preferredFrom = defaultAccountId
        ? encodeLedgerTarget("account", defaultAccountId)
        : null
      const nextFrom =
        preferredFrom && accountTargets.includes(preferredFrom)
          ? preferredFrom
          : accountTargets[0]
      if (nextFrom) {
        setValue("fromTarget", nextFrom, { shouldValidate: true })
      }
    }
    const currentTo = getValues("toTarget")
    if (
      !currentTo ||
      currentTo === CATALOG_NONE ||
      currentTo === getValues("fromTarget")
    ) {
      const from = getValues("fromTarget")
      const nextTo = targets.find((target) => target !== from)
      if (nextTo) {
        setValue("toTarget", nextTo, { shouldValidate: true })
      }
    }
  }, [accounts, defaultAccountId, getValues, groups, setValue, targetsReady])

  return {
    accounts,
    cards,
    institutions,
    groups,
    canTransfer,
    targetsReady,
  }
}
