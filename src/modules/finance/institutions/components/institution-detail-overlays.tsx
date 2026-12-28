"use client"

import { ACCOUNT_DELETE_DESCRIPTION } from "@/src/modules/finance/accounts"
import { CARD_DELETE_DESCRIPTION } from "@/src/modules/finance/cards"
import { InstitutionDetailOptions } from "@/src/modules/finance/institutions/components/institution-detail-options"
import { InstitutionDetailSheets } from "@/src/modules/finance/institutions/components/institution-detail-sheets"
import type { InstitutionDetailSheetParams } from "@/src/modules/finance/institutions/hooks/use-institution-detail-sheets"
import type { InstitutionOptionActions } from "@/src/modules/finance/institutions/components/institution-options"
import { INSTITUTION_DELETE_DESCRIPTION } from "@/src/modules/finance/institutions/hooks/use-institution-removal"
import type { RecordRemovalDialogsProps } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { RecordRemovalDialogs } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCashSummary,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

type RowRemovalDialogs = Omit<RecordRemovalDialogsProps, "deleteDescription">

type InstitutionDetailOverlaysProps = {
  institutionId: string
  isCash: boolean
  institutionType?: FinanceInstitution["type"]
  busy: boolean
  institutions: FinanceInstitution[]
  accounts: FinanceAccount[]
  baseCurrency: string
  display: FinanceMoneyDisplay
  cash: FinanceCashSummary | undefined
  sheets: InstitutionDetailSheetParams
  dialogs: RowRemovalDialogs
  accountDialogs: RowRemovalDialogs
  cardDialogs: RowRemovalDialogs
  actions: InstitutionOptionActions
}

export function InstitutionDetailOverlays({
  institutionId,
  isCash,
  institutionType,
  busy,
  institutions,
  accounts,
  baseCurrency,
  display,
  cash,
  sheets,
  dialogs,
  accountDialogs,
  cardDialogs,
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
        deleteDescription={INSTITUTION_DELETE_DESCRIPTION}
      />
      <RecordRemovalDialogs
        {...accountDialogs}
        deleteDescription={ACCOUNT_DELETE_DESCRIPTION}
      />
      <RecordRemovalDialogs
        {...cardDialogs}
        deleteDescription={CARD_DELETE_DESCRIPTION}
      />
      <InstitutionDetailSheets
        institutionId={institutionId}
        institutions={institutions}
        accounts={accounts}
        baseCurrency={baseCurrency}
        display={display}
        isCash={isCash}
        institutionType={institutionType}
        cash={cash}
        sheets={sheets}
      />
    </>
  )
}
