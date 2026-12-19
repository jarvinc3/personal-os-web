"use client"

import { ImportReviewSheetContent } from "@/src/modules/finance/imports-review/components/import-review-sheet-content"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { ImportReviewItem } from "@/src/modules/finance/shared/types/entities.types"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"

type ImportReviewSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: ImportReviewItem | null
  display: FinanceMoneyDisplay
}

export function ImportReviewSheet({
  open,
  onOpenChange,
  item,
  display,
}: ImportReviewSheetProps) {
  return (
    <Drawer open={open && item !== null} onOpenChange={onOpenChange}>
      <DrawerContent>
        {item ? (
          <ImportReviewSheetContent
            key={item.id}
            item={item}
            display={display}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DrawerContent>
    </Drawer>
  )
}
