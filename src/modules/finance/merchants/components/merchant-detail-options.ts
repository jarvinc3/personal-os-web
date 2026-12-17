import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import { PencilIcon, Trash2Icon } from "lucide-react"

export type MerchantDetailOptionActions = {
  onEdit: () => void
  onDelete: () => void
}

type MerchantDetailOptionsInput = {
  busy: boolean
  actions: MerchantDetailOptionActions
}

export function buildMerchantDetailScreenActions({
  openEdit,
  requestDelete,
}: {
  openEdit: () => void
  requestDelete: () => void
}): MerchantDetailOptionActions {
  return {
    onEdit: openEdit,
    onDelete: requestDelete,
  }
}

export function buildMerchantDetailOptions({
  busy,
  actions,
}: MerchantDetailOptionsInput): RecordOption[] {
  return [
    {
      id: "edit",
      title: "Editar comercio",
      icon: PencilIcon,
      quickAction: true,
      onPress: actions.onEdit,
    },
    {
      id: "delete",
      title: "Eliminar comercio",
      description: "Va a la papelera de reciclaje",
      icon: Trash2Icon,
      destructive: true,
      quickAction: true,
      disabled: busy,
      onPress: actions.onDelete,
    },
  ]
}
