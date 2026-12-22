"use client"

import { MerchantEditSheet } from "@/src/modules/finance/merchants/components/merchant-edit-sheet"
import type { MerchantListActions } from "@/src/modules/finance/merchants/hooks/use-merchant-list-actions"
import { MERCHANT_DELETE_DESCRIPTION } from "@/src/modules/finance/merchants/lib/merchant-removal"
import { RecordRemovalDialogs } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import type { FinanceMerchant } from "@/src/modules/finance/shared/types/entities.types"

type MerchantListOverlaysProps = {
  edit: {
    open: boolean
    onOpenChange: (open: boolean) => void
    merchant: FinanceMerchant | null
  }
  create?: {
    open: boolean
    onOpenChange: (open: boolean) => void
  }
  actions: MerchantListActions
}

export function MerchantListOverlays({
  edit,
  create,
  actions,
}: MerchantListOverlaysProps) {
  return (
    <>
      {edit.merchant ? (
        <MerchantEditSheet
          open={edit.open}
          onOpenChange={edit.onOpenChange}
          merchant={edit.merchant}
        />
      ) : null}

      {create ? (
        <MerchantEditSheet
          mode="create"
          kind="MERCHANT"
          merchant={null}
          open={create.open}
          onOpenChange={create.onOpenChange}
        />
      ) : null}

      <RecordRemovalDialogs
        name={actions.name}
        deleteDescription={MERCHANT_DELETE_DESCRIPTION}
        deleteDialog={actions.deleteDialog}
        permanentDeleteDialog={actions.permanentDeleteDialog}
      />
    </>
  )
}
