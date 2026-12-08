"use client"

import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

export type KeepAwakeSheetParam = ReturnType<typeof useSheetParam>

const HELP_SHEET = "keep-awake-help-sheet"
const ALERT_SHEET = "keep-awake-alert-sheet"
const REMINDER_SHEET = "keep-awake-reminder-sheet"
const HISTORY_SHEET = "keep-awake-history-sheet"

export function useKeepAwakeSheets() {
  const help = useSheetParam(HELP_SHEET)
  const alert = useSheetParam(ALERT_SHEET)
  const reminder = useSheetParam(REMINDER_SHEET)
  const history = useSheetParam(HISTORY_SHEET)

  return { help, alert, reminder, history }
}
