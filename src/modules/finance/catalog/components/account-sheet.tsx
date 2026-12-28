"use client"

import { InstitutionFormSheet } from "@/src/modules/finance/institutions"
import { FinanceCurrencyPickerSheet } from "@/src/modules/finance/shared/components/pickers/finance-currency-picker-sheet"
import { InstitutionPickerSheet } from "@/src/modules/finance/shared/components/pickers/institution-picker-sheet"
import { AccountSheetAppearanceField } from "@/src/modules/finance/catalog/components/account-sheet-appearance-field"
import { AccountSheetFields } from "@/src/modules/finance/catalog/components/account-sheet-fields"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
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
import { SaveIcon, XIcon } from "lucide-react"
import {
  accountTypeOptions,
  useAccountSheetController,
} from "@/src/modules/finance/catalog/hooks/use-account-sheet-controller"
import type { AccountSheetProps } from "@/src/modules/finance/catalog/hooks/use-account-sheet-controller"
import { useAccountSheetSubmit } from "@/src/modules/finance/catalog/hooks/use-account-sheet-submit"

export function AccountSheet(props: AccountSheetProps) {
  const sheet = useAccountSheetController(props)
  const { onSubmit, isPending } = useAccountSheetSubmit({
    account: props.account,
    isEdit: sheet.isEdit,
    lastFourOnly: props.lastFourOnly ?? false,
    institutionType: sheet.selectedInstitution?.type ?? null,
    onCreated: props.onCreated,
    onOpenChange: props.onOpenChange,
    handleSubmit: sheet.handleSubmit,
  })
  const { requestOpenChange, discardChangesDialog } = sheet

  return (
    <>
      <Drawer open={props.open} onOpenChange={requestOpenChange}>
        <DrawerContent>
          <SheetHeader
            title={sheet.isEdit ? "Editar cuenta" : "Nueva cuenta"}
            description={
              sheet.isEdit
                ? "El saldo se calcula con los movimientos."
                : sheet.hasInstitutions
                  ? "Saldo inicial opcional; se ajusta después."
                  : "Crea una institución primero."
            }
            pending={props.pending ?? false}
            actions={<SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.account} />}
          />
          <SheetBody pending={props.pending ?? false}>
            <AccountSheetFields
              control={sheet.control}
              errors={sheet.errors}
              trigger={sheet.trigger}
              account={props.account}
              previewAccount={sheet.previewAccount}
              display={sheet.display}
              typeOptions={accountTypeOptions(
                props.excludeCash ?? false,
                props.allowedTypes
              )}
              accountType={sheet.accountType}
              accountCurrency={sheet.accountCurrency}
              defaultCurrency={props.defaultCurrency}
              lockType={props.lockType ?? false}
              isEdit={sheet.isEdit}
              lastFourOnly={props.lastFourOnly ?? false}
              hasInstitutions={sheet.hasInstitutions}
              selectedInstitution={sheet.selectedInstitution}
              onChangeType={sheet.changeType}
              onPickInstitution={sheet.openInstitutionPicker}
              onPickCurrency={() => sheet.openPicker("currency")}
            />
            <AccountSheetAppearanceField control={sheet.control} />
          </SheetBody>
          {props.pending ? null : (
            <DrawerFooter className={SHEET_FOOTER_CLASS}>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => requestOpenChange(false)}
              >
                <XIcon className="size-4 shrink-0" aria-hidden="true" />
                Cancelar
              </Button>
              <Button
                disabled={
                  isPending || (!sheet.isEdit && !sheet.hasInstitutions)
                }
                className="flex-1"
                onClick={onSubmit}
              >
                {isPending ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <SaveIcon className="size-4 shrink-0" />
                )}
                {isPending ? "Guardando…" : "Guardar"}
              </Button>
            </DrawerFooter>
          )}
        </DrawerContent>
        <InstitutionPickerSheet
          open={sheet.picker === "institution"}
          onOpenChange={sheet.closeHandlerFor("institution")}
          institutions={sheet.institutions}
          value={sheet.institutionId}
          onSelect={sheet.selectInstitution}
          onCreate={() => sheet.openPicker("institutionCreate")}
          createLabel="Nueva institución"
        />

        <FinanceCurrencyPickerSheet
          open={sheet.picker === "currency"}
          onOpenChange={sheet.closeHandlerFor("currency")}
          value={sheet.accountCurrency || props.defaultCurrency}
          onSelect={(next) =>
            sheet.setValue("currency", next, { shouldValidate: true })
          }
        />

        <InstitutionFormSheet
          open={sheet.picker === "institutionCreate"}
          onOpenChange={sheet.closeHandlerFor("institutionCreate")}
          onCreated={sheet.handleInstitutionCreated}
        />
      </Drawer>

      {discardChangesDialog}
    </>
  )
}
