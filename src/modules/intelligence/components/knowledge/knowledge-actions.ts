import { ShieldCheck, Undo2 } from "lucide-react"

import {
  canPromoteKnowledge,
  canRevertKnowledge,
} from "@/src/modules/intelligence/lib/knowledge/knowledge"
import type { KnowledgeItem } from "@/src/modules/intelligence/types/knowledge.types"
import type { RowAction } from "@/src/shared/components/lists/row-actions"

type KnowledgeAdminActionsInput = {
  item: KnowledgeItem
  onPromote: () => void
  onRevert: () => void
}

/** Las acciones de administración según el estado del conocimiento global. */
export function buildKnowledgeAdminActions({
  item,
  onPromote,
  onRevert,
}: KnowledgeAdminActionsInput): RowAction[] {
  const actions: RowAction[] = []

  if (canPromoteKnowledge(item)) {
    actions.push({
      id: "promote",
      label: "Promover",
      icon: ShieldCheck,
      quickAction: true,
      onSelect: onPromote,
    })
  }

  if (canRevertKnowledge(item)) {
    actions.push({
      id: "revert",
      label: "Revertir",
      icon: Undo2,
      destructive: true,
      quickAction: true,
      onSelect: onRevert,
    })
  }

  return actions
}
