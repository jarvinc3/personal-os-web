import { PencilIcon } from "lucide-react"

import type { RowAction } from "@/src/shared/components/lists/row-actions"

type ReviewQueueActionsInput = {
  reviewed: boolean
  onReview: () => void
}

/** Las acciones de una fila de la cola de revisión. */
export function buildReviewQueueActions({
  reviewed,
  onReview,
}: ReviewQueueActionsInput): RowAction[] {
  if (reviewed) {
    return []
  }

  return [
    {
      id: "review",
      label: "Revisar",
      icon: PencilIcon,
      quickAction: true,
      onSelect: onReview,
    },
  ]
}
