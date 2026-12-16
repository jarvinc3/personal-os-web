import { TagsIcon } from "lucide-react"

import type { AiReviewGroup } from "@/src/modules/intelligence/types/intelligence.types"
import { canBatchReviewGroup } from "@/src/modules/intelligence/lib/review/review-groups"
import type { RowAction } from "@/src/shared/components/lists/row-actions"

type ReviewGroupActionsInput = {
  group: AiReviewGroup
  onTag: () => void
}

/** Las acciones de una fila de grupos de revisión. */
export function buildReviewGroupActions({
  group,
  onTag,
}: ReviewGroupActionsInput): RowAction[] {
  if (!canBatchReviewGroup(group)) {
    return []
  }

  return [
    {
      id: "tag",
      label: "Etiquetar",
      icon: TagsIcon,
      quickAction: true,
      onSelect: onTag,
    },
  ]
}
