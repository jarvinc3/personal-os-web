"use client"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useStatementImport } from "@/src/modules/finance/shared/hooks/planning/use-statement-import"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { StatementImportActions } from "@/src/modules/finance/statements/components/statement-import-actions"
import { StatementImportDifference } from "@/src/modules/finance/statements/components/statement-import-difference"
import { StatementImportHeader } from "@/src/modules/finance/statements/components/statement-import-header"
import { StatementImportLines } from "@/src/modules/finance/statements/components/statement-import-lines"
import { StatementImportStatus } from "@/src/modules/finance/statements/components/statement-import-status"
import { useStatementImportActions } from "@/src/modules/finance/statements/hooks/use-statement-import-actions"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { CheckCircleIcon, FileWarningIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

type StatementImportScreenProps = {
  importId: string
}

export function StatementImportScreen({
  importId,
}: StatementImportScreenProps) {
  return (
    <FinanceGate>
      <StatementImportScreenBody importId={importId} />
    </FinanceGate>
  )
}

function StatementImportScreenBody({ importId }: StatementImportScreenProps) {
  const router = useRouter()
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const query = useStatementImport(isEnabled, importId)
  const [adjust, setAdjust] = useState(false)
  const statement = query.data ?? null
  const actions = useStatementImportActions(importId, statement)
  const display: FinanceMoneyDisplay = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  const handleBack = useBackTo(APP_ROUTES.app.financeProducts)

  usePageHeader(
    {
      variant: "secondary",
      title: "Estado de cuenta",
      onBack: handleBack,
    },
    [router]
  )

  if (query.isPending && !statement) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (!statement) {
    return (
      <MissingRecord
        icon={FileWarningIcon}
        title="No encontramos este estado de cuenta"
        description="Puede que se haya descartado."
        backHref={APP_ROUTES.app.financeProducts}
        backLabel="Volver a Productos"
      />
    )
  }

  if (statement.status === "PARSING" || statement.status === "FAILED") {
    return <StatementImportStatus statement={statement} />
  }

  const applied = statement.status === "APPLIED"

  return (
    <div className="flex flex-col gap-5">
      {applied ? (
        <Alert>
          <CheckCircleIcon />
          <AlertTitle>Estado de cuenta aplicado</AlertTitle>
          <AlertDescription>
            {statement.counts.lines} movimientos revisados.
          </AlertDescription>
        </Alert>
      ) : null}
      <StatementImportHeader statement={statement} display={display} />
      {!applied && statement.difference !== null ? (
        <StatementImportDifference
          difference={statement.difference}
          display={display}
          hasAdjustment={Boolean(statement.adjustment)}
          adjust={adjust}
          onAdjustChange={setAdjust}
        />
      ) : null}
      <StatementImportLines
        statement={statement}
        display={display}
        applied={applied}
        onToggle={actions.onToggle}
      />
      <StatementImportActions
        applied={applied}
        applyPending={actions.applyPending}
        discardPending={actions.discardPending}
        onApply={() => void actions.onApply(adjust)}
        onDiscard={actions.onDiscard}
      />
      {query.error ? (
        <ErrorState
          message={financeLoadErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : null}
    </div>
  )
}
