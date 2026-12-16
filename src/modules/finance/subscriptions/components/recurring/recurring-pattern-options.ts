import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { FinanceRecurringPattern } from "@/src/modules/finance/shared/types/entities.types"
import { CheckIcon, XIcon } from "lucide-react"

export type RecurringPatternOptionId = "confirm" | "dismiss"

export type RecurringPatternOption = RecordOption & {
  id: RecurringPatternOptionId
}

type RecurringPatternOptionActions = {
  onConfirm: () => void
  onDismiss: () => void
}

type RecurringPatternOptionsInput = {
  status: FinanceRecurringPattern["status"]
  busy: boolean
  actions: RecurringPatternOptionActions
}

export function buildRecurringPatternOptions({
  status,
  busy,
  actions,
}: RecurringPatternOptionsInput): RecurringPatternOption[] {
  if (status !== "SUGGESTED") {
    return []
  }
  return [
    {
      id: "confirm",
      title: "Confirmar",
      icon: CheckIcon,
      quickAction: true,
      disabled: busy,
      onPress: actions.onConfirm,
    },
    {
      id: "dismiss",
      title: "Descartar",
      icon: XIcon,
      quickAction: true,
      disabled: busy,
      onPress: actions.onDismiss,
    },
  ]
}
