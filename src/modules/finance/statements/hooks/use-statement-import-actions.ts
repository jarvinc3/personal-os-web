"use client"

import {
  useApplyStatementImport,
  useDiscardStatementImport,
  useUpdateStatementLine,
} from "@/src/modules/finance/shared/hooks/use-statement-import"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/finance-error"
import {
  statementImportQueryKey,
  STATEMENT_IMPORT_LIST_QUERY_KEYS,
} from "@/src/modules/finance/shared/lib/delete-query-keys"
import { statementLineDefaultDecision } from "@/src/modules/finance/shared/lib/statement-import"
import type {
  FinanceStatementImport,
  FinanceStatementImportLine,
} from "@/src/modules/finance/shared/types/entities"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/app-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"

/** Line decisions and the final apply or discard of a statement import. */
export function useStatementImportActions(
  importId: string,
  statement: FinanceStatementImport | null
) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const updateLine = useUpdateStatementLine(importId)
  const apply = useApplyStatementImport(importId)
  const discard = useDiscardStatementImport(importId)

  async function onToggle(
    line: FinanceStatementImportLine,
    isChecked: boolean
  ) {
    if (!statement) {
      return
    }
    const fallback = statementLineDefaultDecision(line)
    try {
      await updateLine.mutateAsync({
        lineId: line.id,
        decision: isChecked ? fallback : "IGNORE",
      })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onApply(adjust: boolean) {
    try {
      await apply.mutateAsync(adjust)
      appToast.success({ text1: "Estado de cuenta aplicado" })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onDiscard() {
    try {
      await discard.mutateAsync()
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [statementImportQueryKey(importId)],
        listKeys: STATEMENT_IMPORT_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financeProducts,
      })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return {
    onToggle,
    onApply,
    onDiscard,
    applyPending: apply.isPending,
    discardPending: discard.isPending,
  }
}
