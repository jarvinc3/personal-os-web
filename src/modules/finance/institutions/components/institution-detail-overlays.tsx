"use client"

import { InstitutionDetailOptions } from "@/src/modules/finance/institutions/components/institution-detail-options"
import { InstitutionDetailSheets } from "@/src/modules/finance/institutions/components/institution-detail-sheets"
import type { InstitutionDetailSheetParams } from "@/src/modules/finance/institutions/hooks/use-institution-detail-sheets"
import type { RecordRemovalDialogsProps } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { RecordRemovalDialogs } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type {
  FinanceCashSummary,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities"

type InstitutionOptionActions = {
  onEdit: () => void
  onNewAccount: () => void
  onNewCard: () => void
  onNewLoan: () => void
  onArchive: () => void
  onDelete: () => void
}

type InstitutionDetailOverlaysProps = {
  institutionId: string
  isCash: boolean
  busy: boolean
  institutions: FinanceInstitution[]
  baseCurrency: string
  display: FinanceMoneyDisplay
  cash: FinanceCashSummary | undefined
  sheets: InstitutionDetailSheetParams
  dialogs: Omit<RecordRemovalDialogsProps, "deleteDescription">
  actions: InstitutionOptionActions
}

const DELETE_DESCRIPTION =
  "Se eliminan cuentas, tarjetas, correos ligados y préstamos. No se puede deshacer."

/** Options, removal confirmations and sheets of the institution detail. */
export function InstitutionDetailOverlays({
  institutionId,
  isCash,
  busy,
  institutions,
  baseCurrency,
  display,
  cash,
  sheets,
  dialogs,
  actions,
}: InstitutionDetailOverlaysProps) {
  return (
    <>
      <InstitutionDetailOptions
        open={sheets.options.open}
        onOpenChange={sheets.options.setOpen}
        name={dialogs.name}
        isCash={isCash}
        busy={busy}
        actions={actions}
      />
      <RecordRemovalDialogs
        {...dialogs}
        deleteDescription={DELETE_DESCRIPTION}
      />
      <InstitutionDetailSheets
        institutionId={institutionId}
        institutions={institutions}
        baseCurrency={baseCurrency}
        display={display}
        isCash={isCash}
        cash={cash}
        sheets={sheets}
      />
    </>
  )
}
