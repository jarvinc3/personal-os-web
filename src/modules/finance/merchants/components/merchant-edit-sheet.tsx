"use client"

import { SaveIcon, XIcon } from "lucide-react"
import { useRef } from "react"

import { CategoryPickerSheet } from "@/src/modules/finance/shared/components/pickers/category-picker-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { MerchantAliasFields } from "@/src/modules/finance/merchants/components/merchant-alias-fields"
import { MerchantCategoryFields } from "@/src/modules/finance/merchants/components/merchant-category-fields"
import { MerchantIdentityFields } from "@/src/modules/finance/merchants/components/merchant-identity-fields"
import { MerchantLogoFields } from "@/src/modules/finance/merchants/components/merchant-logo-fields"
import { useMerchantEditActions } from "@/src/modules/finance/merchants/hooks/use-merchant-edit-actions"
import { useMerchantAliases } from "@/src/modules/finance/merchants/hooks/use-merchant-aliases"
import { useMerchantEditForm } from "@/src/modules/finance/merchants/hooks/use-merchant-edit-form"
import type { FinanceMerchant } from "@/src/modules/finance/shared/types/entities.types"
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

export function MerchantEditSheet({
  open,
  onOpenChange,
  merchant,
  mode = "edit",
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  merchant: FinanceMerchant | null
  /**
   * «create» uses the same form with no merchant behind: the own logo is
   * uploaded later, on the merchant that already exists.
   */
  mode?: "edit" | "create"
}) {
  const isCreate = mode === "create"
  const fileInputRef = useRef<HTMLInputElement>(null)
  const form = useMerchantEditForm({ open, onOpenChange, merchant })
  const actions = useMerchantEditActions({
    merchant,
    isCreate,
    onOpenChange,
    handleSubmit: form.handleSubmit,
    setValue: form.setValue,
    setConflictMerchantId: form.setConflictMerchantId,
  })
  const aliases = useMerchantAliases({
    aliases: form.aliases,
    aliasDraft: form.aliasDraft,
    setAliasDraft: form.setAliasDraft,
    setValue: form.setValue,
  })

  return (
    <>
      <Drawer open={open} onOpenChange={form.requestOpenChange}>
        <DrawerContent>
          <SheetHeader
            title={isCreate ? "Nuevo comercio" : "Editar comercio"}
            description={
              isCreate
                ? "Escribe el nombre y, si quieres, su categoría. El logo propio se añade después, al editar el comercio."
                : "Cambia el nombre, el logo, la categoría y los nombres alternativos."
            }
            pending={actions.isPending}
            actions={
              <SheetHelpAction
                sheetKey={
                  isCreate
                    ? FINANCE_SHEET_KEYS.merchantCreate
                    : FINANCE_SHEET_KEYS.merchantEdit
                }
              />
            }
          />
          <SheetBody pending={actions.isPending}>
            <MerchantIdentityFields
              control={form.control}
              errors={form.errors}
              merchant={merchant}
              isCreate={isCreate}
              isPending={actions.isPending}
              name={form.name}
              previewLogo={form.previewLogo}
              previewDomain={form.previewDomain}
              conflictMerchantId={form.conflictMerchantId}
              fileInputRef={fileInputRef}
              onPickLogo={(file) => void actions.onPickLogo(file)}
            />
            <MerchantLogoFields
              isCreate={isCreate}
              isPending={actions.isPending}
              previewLogo={form.previewLogo}
              setValue={form.setValue}
            />
            <MerchantAliasFields
              aliases={form.aliases}
              aliasDraft={form.aliasDraft}
              onAliasDraftChange={form.setAliasDraft}
              onAddAlias={aliases.addAlias}
              onRemoveAlias={aliases.removeAlias}
            />
            <MerchantCategoryFields
              errors={form.errors}
              setValue={form.setValue}
              categoryType={form.categoryType}
              onPickType={form.setPickedType}
              selectedCategory={form.selectedCategory}
              suggested={form.suggested}
              isPending={actions.isPending}
              onPickCategory={() => form.openPicker("category")}
              onConfirmSuggested={() => void actions.confirmSuggestedCategory()}
            />
          </SheetBody>
          <MerchantEditFooter
            isPending={actions.isPending}
            canSave={isCreate || (form.isDirty && Boolean(merchant))}
            onCancel={() => form.requestOpenChange(false)}
            onSubmit={actions.onSubmit}
          />
        </DrawerContent>
        <CategoryPickerSheet
          open={form.picker === "category"}
          onOpenChange={form.closeHandlerFor("category")}
          categories={form.categories}
          categoryType={form.categoryType}
          onSelect={(next) =>
            form.setValue("categoryId", next, { shouldDirty: true })
          }
        />
      </Drawer>

      {form.discardChangesDialog}
    </>
  )
}

function MerchantEditFooter({
  isPending,
  canSave,
  onCancel,
  onSubmit,
}: {
  isPending: boolean
  canSave: boolean
  onCancel: () => void
  onSubmit: () => void
}) {
  if (isPending) {
    return null
  }
  return (
    <DrawerFooter className={SHEET_FOOTER_CLASS}>
      <Button
        type="button"
        variant="outline"
        className="flex-1"
        onClick={onCancel}
      >
        <XIcon className="size-4 shrink-0" aria-hidden="true" />
        Cancelar
      </Button>
      <Button
        type="button"
        className="flex-1"
        disabled={!canSave}
        onClick={onSubmit}
      >
        {isPending ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <SaveIcon className="size-4 shrink-0" />
        )}
        {isPending ? "Guardando..." : "Guardar"}
      </Button>
    </DrawerFooter>
  )
}
