"use client"

import { SaveIcon, TrashIcon, XIcon } from "lucide-react"

import { CategoryPickerSheet } from "@/src/modules/finance/shared/components/pickers/category-picker-sheet"
import { PermanentDeletionDialog } from "@/src/modules/finance/shared/components/permanent-deletion-dialog"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import {
  FINANCE_CATEGORY_TYPE_LABEL,
  FINANCE_CATEGORY_TYPES,
  type FinanceCategory,
  type FinanceCategoryType,
} from "@/src/modules/finance/shared/types/entities.types"
import { CategorySheetAppearanceField } from "@/src/modules/finance/catalog/components/category-sheet-appearance-field"
import { CategorySheetDataFields } from "@/src/modules/finance/catalog/components/category-sheet-data-fields"
import { CategorySheetTypeField } from "@/src/modules/finance/catalog/components/category-sheet-type-field"
import { useCategorySheetActions } from "@/src/modules/finance/catalog/hooks/use-category-sheet-actions"
import { useCategorySheetForm } from "@/src/modules/finance/catalog/hooks/use-category-sheet-form"
import { SheetHelpAction } from "@/src/modules/help"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/src/shared/components/ui/alert-dialog"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { Separator } from "@/src/shared/components/ui/separator"
import { Spinner } from "@/src/shared/components/ui/spinner"

const TYPE_OPTIONS: {
  value: FinanceCategoryType
  label: string
}[] = FINANCE_CATEGORY_TYPES.map((value) => ({
  value,
  label: FINANCE_CATEGORY_TYPE_LABEL[value],
}))

export function CategorySheet({
  open,
  onOpenChange,
  category,
  categories,
  defaultType = "EXPENSE",
  pending = false,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: FinanceCategory | null
  categories: FinanceCategory[]
  defaultType?: FinanceCategoryType
  pending?: boolean
  onSaved?: (category: FinanceCategory) => void
}) {
  const sheet = useCategorySheetForm({
    open,
    onOpenChange,
    category,
    categories,
    defaultType,
  })
  const actions = useCategorySheetActions({
    category,
    onOpenChange,
    onSaved,
    handleSubmit: sheet.handleSubmit,
  })

  return (
    <>
      <Drawer open={open} onOpenChange={sheet.requestOpenChange}>
        <DrawerContent>
          <SheetHeader
            title={
              sheet.isEdit
                ? sheet.isSystem
                  ? "Categoría del sistema"
                  : "Editar categoría"
                : "Nueva categoría"
            }
            description={
              sheet.isSystem
                ? "Esta categoría viene con el sistema. No se puede editar ni eliminar."
                : undefined
            }
            pending={pending}
            actions={<SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.category} />}
          />
          <SheetBody pending={pending}>
            <CategorySheetTypeField
              control={sheet.control}
              typeOptions={TYPE_OPTIONS}
              typeLocked={sheet.typeLocked}
              isEdit={sheet.isEdit}
              isSystem={sheet.isSystem}
              name={sheet.name}
              icon={sheet.icon}
              color={sheet.color}
            />
            <CategorySheetDataFields
              control={sheet.control}
              errors={sheet.errors}
              isSystem={sheet.isSystem}
              selectedParent={sheet.selectedParent}
              emojiSuggestions={sheet.emojiSuggestions}
              onPickEmoji={(emoji) =>
                sheet.setValue("icon", emoji, { shouldValidate: true })
              }
              onPickParent={() => sheet.openPicker("parent")}
            />
            <CategorySheetAppearanceField
              control={sheet.control}
              isSystem={sheet.isSystem}
            />

            <CategorySheetDeleteButton
              visible={sheet.isEdit && !sheet.isSystem}
              isPending={actions.isPending}
              onPress={() => actions.setConfirmOpen(true)}
            />
          </SheetBody>
          <CategorySheetFooter
            pending={pending}
            isPending={actions.isPending}
            isSystem={sheet.isSystem}
            onCancel={() => sheet.requestOpenChange(false)}
            onSubmit={actions.onSubmit}
          />
        </DrawerContent>
        {sheet.discardChangesDialog}

        <CategorySheetDeleteDialog
          open={actions.confirmOpen}
          isDeleting={actions.isDeleting}
          categoryName={category?.name ?? "esta categoría"}
          onOpenChange={actions.setConfirmOpen}
          onDelete={actions.onDelete}
        />
        <PermanentDeletionDialog
          name={category?.name ?? "esta categoría"}
          dialog={actions.permanentDialog}
        />
        <CategoryPickerSheet
          open={sheet.picker === "parent"}
          onOpenChange={sheet.closeHandlerFor("parent")}
          categories={categories.filter((item) => item.id !== category?.id)}
          categoryType={sheet.selectedType}
          onSelect={(next) =>
            sheet.setValue("parentId", next, { shouldValidate: true })
          }
        />
      </Drawer>
    </>
  )
}

function CategorySheetFooter({
  pending,
  isPending,
  isSystem,
  onCancel,
  onSubmit,
}: {
  pending: boolean
  isPending: boolean
  isSystem: boolean
  onCancel: () => void
  onSubmit: () => void
}) {
  if (pending) {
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
      {isSystem ? null : (
        <Button disabled={isPending} className="flex-1" onClick={onSubmit}>
          {isPending ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <SaveIcon className="size-4 shrink-0" />
          )}
          {isPending ? "Guardando…" : "Guardar"}
        </Button>
      )}
    </DrawerFooter>
  )
}

function CategorySheetDeleteButton({
  visible,
  isPending,
  onPress,
}: {
  visible: boolean
  isPending: boolean
  onPress: () => void
}) {
  if (!visible) {
    return null
  }
  return (
    <>
      <Separator />
      <Button
        variant="destructive"
        size="lg"
        disabled={isPending}
        className="flex-1 py-2"
        onClick={onPress}
      >
        {isPending ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <TrashIcon className="size-4" />
        )}
        {isPending ? "Eliminando…" : "Eliminar categoría"}
      </Button>
    </>
  )
}

function CategorySheetDeleteDialog({
  open,
  isDeleting,
  categoryName,
  onOpenChange,
  onDelete,
}: {
  open: boolean
  isDeleting: boolean
  categoryName: string
  onOpenChange: (open: boolean) => void
  onDelete: () => void
}) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !isDeleting) {
          onOpenChange(false)
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <TrashIcon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>¿Eliminar “{categoryName}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Los movimientos que la usan quedan sin categoría. No se puede
            deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isDeleting}
            onClick={onDelete}
          >
            {isDeleting ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <TrashIcon className="size-4 shrink-0" aria-hidden="true" />
            )}
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
