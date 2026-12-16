"use client"

import { useState } from "react"

import { useUpdateCategory } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"

export function useCategoryUnlink() {
  const [unlinkingId, setUnlinkingId] = useState<string | null>(null)
  const updateCategory = useUpdateCategory()

  async function unlink(category: FinanceCategory): Promise<void> {
    const previousParentId = category.parentId
    if (!previousParentId) {
      return
    }
    setUnlinkingId(category.id)
    try {
      await updateCategory.mutateAsync({
        id: category.id,
        body: { parentId: null },
      })
      showUndoToast("Subcategoría quitada", () => {
        updateCategory.mutate(
          { id: category.id, body: { parentId: previousParentId } },
          {
            onError: (error) =>
              appToast.error({ text1: financeErrorMessage(error) }),
          }
        )
      })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    } finally {
      setUnlinkingId(null)
    }
  }

  return { unlinkingId, unlink }
}
