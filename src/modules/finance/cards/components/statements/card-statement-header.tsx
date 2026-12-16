"use client"

import { CalendarIcon } from "lucide-react"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import { joinPlanningCaption } from "@/src/modules/finance/shared/lib/planning/planning-lists"
import {
  FINANCE_CARD_STATEMENT_STATUS_LABEL,
  type FinanceCardStatementDetail,
} from "@/src/modules/finance/shared/types/entities.types"
import { SheetHelpAction } from "@/src/modules/help"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SheetHeaderMenu } from "@/src/shared/components/sheets/sheet-header-menu"

type CardStatementHeaderProps = {
  detail: FinanceCardStatementDetail | undefined
  isEditing: boolean
  locale: string
  onStartEdit: () => void
}

export function CardStatementHeader({
  detail,
  isEditing,
  locale,
  onStartEdit,
}: CardStatementHeaderProps) {
  return (
    <SheetHeader
      title="Estado de cuenta"
      description={
        detail
          ? joinPlanningCaption(
              `Corte ${formatCalendarDate(detail.statement.cycleEnd, locale)}`,
              detail.statement.dueDate
                ? `Vence ${formatCalendarDate(detail.statement.dueDate, locale)}`
                : undefined,
              FINANCE_CARD_STATEMENT_STATUS_LABEL[detail.statement.status]
            )
          : undefined
      }
      actions={
        <>
          <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.cardStatement} />
          <SheetHeaderMenu
            label="Opciones del estado de cuenta"
            actions={
              detail && !isEditing
                ? [
                    {
                      id: "register-cycle",
                      label: "Registrar corte",
                      icon: CalendarIcon,
                      onSelect: onStartEdit,
                    },
                  ]
                : []
            }
          />
        </>
      }
    />
  )
}
