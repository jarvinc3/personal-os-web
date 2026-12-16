import { PencilIcon, Trash2Icon } from "lucide-react"

import type { RowAction } from "@/src/shared/components/lists/row-actions"

type AgentMemoryActionsInput = {
  onEdit: () => void
  onDelete: () => void
}

/** Las acciones de una memoria confirmada del agente. */
export function buildAgentMemoryActions({
  onEdit,
  onDelete,
}: AgentMemoryActionsInput): RowAction[] {
  return [
    {
      id: "edit",
      label: "Editar",
      icon: PencilIcon,
      quickAction: true,
      onSelect: onEdit,
    },
    {
      id: "delete",
      label: "Borrar",
      icon: Trash2Icon,
      destructive: true,
      quickAction: true,
      onSelect: onDelete,
    },
  ]
}
