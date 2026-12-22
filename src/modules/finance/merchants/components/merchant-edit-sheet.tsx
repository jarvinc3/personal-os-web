"use client"

import { HandCoinsIcon, SaveIcon, StoreIcon, XIcon } from "lucide-react"

import { CategoryPickerSheet } from "@/src/modules/finance/shared/components/pickers/category-picker-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { MerchantAliasFields } from "@/src/modules/finance/merchants/components/merchant-alias-fields"
import { MerchantCategoryFields } from "@/src/modules/finance/merchants/components/merchant-category-fields"
import { MerchantFormPreview } from "@/src/modules/finance/merchants/components/merchant-form-preview"
import { MerchantIdentityFields } from "@/src/modules/finance/merchants/components/merchant-identity-fields"
import { MerchantLogoFields } from "@/src/modules/finance/merchants/components/merchant-logo-fields"
import { useMerchantEditActions } from "@/src/modules/finance/merchants/hooks/use-merchant-edit-actions"
import { useMerchantAliases } from "@/src/modules/finance/merchants/hooks/use-merchant-aliases"
import { useMerchantEditForm } from "@/src/modules/finance/merchants/hooks/use-merchant-edit-form"
import type {
  FinanceMerchant,
  FinanceMerchantKind,
} from "@/src/modules/finance/shared/types/entities.types"
import { SheetHelpAction } from "@/src/modules/help"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"

function merchantEditCopy({
  isCreate,
  isOrigin,
}: {
  isCreate: boolean
  isOrigin: boolean
}): { title: string; description: string } {
  if (isCreate) {
    return {
      title: isOrigin ? "Nuevo origen" : "Nuevo comercio",
      description: isOrigin
        ? "Nombre y categoría del origen; el logo se añade después."
        : "Nombre y categoría; el logo se añade después.",
    }
  }
  return {
    title: isOrigin ? "Editar origen" : "Editar comercio",
    description: isOrigin
      ? "Nombre, logo, categoría y alias del origen."
      : "Nombre, logo, categoría y alias.",
  }
}

export function MerchantEditSheet({
  open,
  onOpenChange,
  merchant,
  mode = "edit",
  kind = "MERCHANT",
  onCreated,
  categoryPicker = "route",
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  merchant: FinanceMerchant | null
  /**
   * «create» uses the same form with no merchant behind: the chosen own logo
   * is uploaded right after the merchant is created.
   */
  mode?: "edit" | "create"
  kind?: FinanceMerchantKind
  onCreated?: (merchant: FinanceMerchant) => void
  categoryPicker?: "route" | "local"
}) {
  const isCreate = mode === "create"
  const resolvedKind = merchant?.kind ?? kind
  const copy = merchantEditCopy({
    isCreate,
    isOrigin: resolvedKind === "ORIGIN",
  })
  const form = useMerchantEditForm({
    open,
    onOpenChange,
    merchant,
    kind: resolvedKind,
    categoryPicker,
  })
  const actions = useMerchantEditActions({
    merchant,
    isCreate,
    kind: resolvedKind,
    onCreated,
    onOpenChange: form.closeAfterSave,
    handleSubmit: form.handleSubmit,
    setValue: form.setValue,
    setConflictMerchantId: form.setConflictMerchantId,
    pendingLogoFile: form.pendingLogoFile,
    onLogoUploaded: form.setPendingLogoFile,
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
            title={copy.title}
            description={copy.description}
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
            <MerchantEditFields
              isCreate={isCreate}
              kind={resolvedKind}
              form={form}
              actions={actions}
              aliases={aliases}
            />
          </SheetBody>
          <MerchantEditFooter
            isPending={actions.isPending}
            canSave={isCreate || (form.isDirty && Boolean(merchant))}
            onCancel={() => form.requestOpenChange(false)}
            onSubmit={() => void actions.onSubmit()}
          />
        </DrawerContent>
        <CategoryPickerSheet
          open={form.picker === "category"}
          onOpenChange={form.closeHandlerFor("category")}
          categories={form.categories}
          initialCategoryType={form.initialCategoryType}
          onSelect={(next) =>
            form.setValue("categoryId", next, { shouldDirty: true })
          }
        />
      </Drawer>

      {form.discardChangesDialog}
    </>
  )
}

function MerchantEditFields({
  isCreate,
  kind,
  form,
  actions,
  aliases,
}: {
  isCreate: boolean
  kind: FinanceMerchantKind
  form: ReturnType<typeof useMerchantEditForm>
  actions: ReturnType<typeof useMerchantEditActions>
  aliases: ReturnType<typeof useMerchantAliases>
}) {
  const isOrigin = kind === "ORIGIN"
  const DataIcon = isOrigin ? HandCoinsIcon : StoreIcon

  return (
    <>
      <MerchantFormPreview
        name={form.name}
        kind={kind}
        logoUrl={form.previewLogo}
        category={form.selectedCategory}
        aliases={form.aliases}
      />

      <SummarySection
        title={isOrigin ? "Datos del origen" : "Datos del comercio"}
        icon={DataIcon}
      >
        <MerchantIdentityFields
          control={form.control}
          errors={form.errors}
          kind={kind}
          conflictMerchantId={form.conflictMerchantId}
        />
        <MerchantLogoFields
          isCreate={isCreate}
          kind={kind}
          isUploading={actions.isUploadingLogo}
          name={form.name}
          storedLogoUrl={form.brandLogoUrl}
          setValue={form.setValue}
          onPickLogo={actions.onPickLogo}
          onPendingLogoFileChange={form.setPendingLogoFile}
          onClearLogoSelection={form.clearPendingLogo}
        />
        <MerchantAliasFields
          kind={kind}
          aliases={form.aliases}
          aliasDraft={form.aliasDraft}
          onAliasDraftChange={form.setAliasDraft}
          onAddAlias={aliases.addAlias}
          onRemoveAlias={aliases.removeAlias}
        />
      </SummarySection>

      <MerchantCategoryFields
        errors={form.errors}
        selectedCategory={form.selectedCategory}
        suggested={form.suggested}
        isPending={actions.isPending}
        onPickCategory={() => form.openPicker("category")}
        onConfirmSuggested={() => void actions.confirmSuggestedCategory()}
      />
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
        <SaveIcon className="size-4 shrink-0" />
        Guardar
      </Button>
    </DrawerFooter>
  )
}
