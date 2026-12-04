import { StatementImportButton } from "@/src/modules/finance/shared/components/statement-import-button"
import { translateFinanceError } from "@/src/modules/finance/shared/lib/finance-error-messages"
import type { FinanceStatementImport } from "@/src/modules/finance/shared/types/entities"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { FileWarningIcon } from "lucide-react"

type StatementImportStatusProps = {
  statement: FinanceStatementImport
}

/** Waiting or failed read of the statement, before its lines are reviewed. */
export function StatementImportStatus({
  statement,
}: StatementImportStatusProps) {
  if (statement.status === "PARSING") {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="font-semibold">Leyendo el PDF</p>
        <p className="text-sm text-muted-foreground">
          Estamos extrayendo el periodo y los movimientos.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <Alert variant="destructive">
        <FileWarningIcon />
        <AlertTitle>No pudimos leer el estado de cuenta</AlertTitle>
        <AlertDescription>
          {translateFinanceError(
            400,
            statement.failureReason ?? "",
            statement.error ?? undefined
          )}
        </AlertDescription>
      </Alert>
      <StatementImportButton
        cardId={
          statement.target.kind === "CARD" ? statement.target.id : undefined
        }
        accountId={
          statement.target.kind === "ACCOUNT" ? statement.target.id : undefined
        }
        label="Subir otra vez"
        className="w-full"
      />
    </div>
  )
}
