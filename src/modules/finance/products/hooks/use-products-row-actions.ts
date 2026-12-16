"use client"

import { useRouter } from "next/navigation"

import {
  buildAccountDetailOptions,
  useAccountRemoval,
  useAccountRowSheets,
} from "@/src/modules/finance/accounts"
import {
  buildInstitutionOptions,
  institutionCardFormHref,
  institutionLoanFormHref,
  useInstitutionRemoval,
} from "@/src/modules/finance/institutions"
import type { ProductsOverview } from "@/src/modules/finance/products/hooks/use-products-overview"
import { recordOptionsToRowActions } from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import { isCashInstitution } from "@/src/modules/finance/shared/lib/instruments/cash"
import type { InstitutionStackItem } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type ProductsRowActionsInput = {
  overview: ProductsOverview
}

export function useProductsRowActions({ overview }: ProductsRowActionsInput) {
  const router = useRouter()
  const accountSheets = useAccountRowSheets({
    accounts: overview.accountsQuery.data,
    accountsPending: overview.accountsQuery.isPending,
  })
  const accountRemoval = useAccountRemoval({ stayOnPage: true })
  const institutionRemoval = useInstitutionRemoval({ stayOnPage: true })

  function stackItemOptions(item: InstitutionStackItem) {
    if (item.kind === "cash") {
      return buildAccountDetailOptions({
        busy: accountRemoval.busy,
        actions: {
          onEdit: () => accountSheets.account.setOpen(true, item.account.id),
          onAdjustBalance: () =>
            accountSheets.accountBalance.setOpen(true, item.account.id),
          onReconcile: () =>
            accountSheets.accountReconciliation.setOpen(true, item.account.id),
          onHistory: () =>
            accountSheets.accountHistory.setOpen(true, item.account.id),
          onArchive: () => void accountRemoval.archiveNow(item.account),
          onDelete: () => accountRemoval.requestDelete(item.account),
        },
      })
    }
    const institution = item.institution
    return buildInstitutionOptions({
      isCash: isCashInstitution(institution),
      busy: institutionRemoval.busy,
      actions: {
        onEdit: () =>
          router.push(APP_ROUTES.app.financeInstitutionEdit(institution.id)),
        onNewAccount: () =>
          router.push(
            `${APP_ROUTES.app.financeInstitution(institution.id)}?sheet=${FINANCE_SHEET_KEYS.account}`
          ),
        onNewCard: () => router.push(institutionCardFormHref(institution.id)),
        onNewLoan: () => router.push(institutionLoanFormHref(institution.id)),
        onArchive: () => void institutionRemoval.archiveNow(institution),
        onDelete: () => institutionRemoval.requestDelete(institution),
      },
    })
  }

  return {
    rowActionsForItem: (item: InstitutionStackItem) =>
      recordOptionsToRowActions(stackItemOptions(item)),
    accountSheets,
    accountDialogs: accountRemoval.dialogs,
    institutionDialogs: institutionRemoval.dialogs,
    institutions: overview.institutionsQuery.data ?? [],
    cash: overview.balanceSheetQuery.data?.cash,
  }
}

export type ProductsRowActionsState = ReturnType<typeof useProductsRowActions>
