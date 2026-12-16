import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import { RotateCcwIcon } from "lucide-react"

export type RecycleBinOption = RecordOption & { id: "restore" }

type RecycleBinOptionsInput = {
  disabled: boolean
  onRestore: () => void
}

export function buildRecycleBinOptions({
  disabled,
  onRestore,
}: RecycleBinOptionsInput): RecycleBinOption[] {
  return [
    {
      id: "restore",
      title: "Restaurar",
      icon: RotateCcwIcon,
      quickAction: true,
      disabled,
      onPress: onRestore,
    },
  ]
}
