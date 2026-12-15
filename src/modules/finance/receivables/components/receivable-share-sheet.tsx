"use client"

import { CheckIcon, LinkIcon } from "lucide-react"

import { ReceivableShareDebtor } from "@/src/modules/finance/receivables/components/receivable-share-debtor"
import { ReceivableShareLink } from "@/src/modules/finance/receivables/components/receivable-share-link"
import { ReceivableShareRevokeDialog } from "@/src/modules/finance/receivables/components/receivable-share-revoke-dialog"
import { ReceivableShareSummary } from "@/src/modules/finance/receivables/components/receivable-share-summary"
import { useReceivableShare } from "@/src/modules/finance/receivables/hooks/use-receivable-share"
import { useReceivableShareLink } from "@/src/modules/finance/receivables/hooks/use-receivable-share-link"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"
import { SheetHelpAction } from "@/src/modules/help"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { Spinner } from "@/src/shared/components/ui/spinner"

type ReceivableShareSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  receivables: readonly FinanceReceivable[]
  display: FinanceMoneyDisplay
}

export function ReceivableShareSheet({
  open,
  onOpenChange,
  receivables,
  display,
}: ReceivableShareSheetProps) {
  const shareForm = useReceivableShare({ receivables, display })
  const share = shareForm.share
  const link = useReceivableShareLink({
    share,
    onRevoked: shareForm.replaceShare,
  })

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={(next) => {
          if (!next) {
            shareForm.clearShare()
          }
          onOpenChange(next)
        }}
      >
        <DrawerContent>
          <SheetHeader
            title="Compartir cobros"
            description="Genera un link para que vea cuánto te debe. No necesita cuenta."
            actions={
              <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.receivableShare} />
            }
          />
          <SheetBody>
            <ReceivableShareDebtor
              control={shareForm.control}
              errors={shareForm.errors}
            />

            <ReceivableShareSummary
              lines={shareForm.lines}
              totals={shareForm.totals}
              display={display}
              isEmpty={receivables.length === 0}
            />

            {share ? (
              <ReceivableShareLink
                share={share}
                pendingLabel={shareForm.pendingLabel}
                receivablesCount={receivables.length}
                isRevoking={link.isRevoking}
                onCopy={() => void link.copy()}
                onRevoke={link.askRevoke}
                onRegenerate={shareForm.clearShare}
              />
            ) : null}
          </SheetBody>
          <DrawerFooter className={SHEET_FOOTER_CLASS}>
            {share ? (
              <Button
                type="button"
                className="flex-1"
                onClick={() => onOpenChange(false)}
              >
                <CheckIcon className="size-4 shrink-0" />
                Listo
              </Button>
            ) : (
              <Button
                type="button"
                className="flex-1"
                disabled={!shareForm.canGenerate}
                onClick={() => void shareForm.submit()}
              >
                {shareForm.isPending ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <LinkIcon className="size-4 shrink-0" />
                )}
                {shareForm.isPending ? "Generando link…" : "Generar link"}
              </Button>
            )}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <ReceivableShareRevokeDialog
        open={link.confirmRevoke}
        isRevoking={link.isRevoking}
        onOpenChange={(next) => {
          if (next) {
            link.askRevoke()
            return
          }
          link.cancelRevoke()
        }}
        onConfirm={() => void link.revoke()}
      />
    </>
  )
}
