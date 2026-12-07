"use client"

import { RepeatIcon, SaveIcon, XIcon } from "lucide-react"

import {
  BrandPicker,
  type BrandHit,
} from "@/src/modules/finance/shared/components/brand-picker"
import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { CategoryPickerSheet } from "@/src/modules/finance/shared/components/pickers/category-picker-sheet"
import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { FinanceCurrencyPickerSheet } from "@/src/modules/finance/shared/components/pickers/finance-currency-picker-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSubscription } from "@/src/modules/finance/shared/types/entities.types"
import {
  SubscriptionBillingFields,
  SubscriptionChargeFields,
} from "@/src/modules/finance/subscriptions/components/sheets/subscription-charge-fields"
import { SubscriptionDetailFields } from "@/src/modules/finance/subscriptions/components/sheets/subscription-detail-fields"
import { SubscriptionPaymentFields } from "@/src/modules/finance/subscriptions/components/sheets/subscription-payment-fields"
import type { SubscriptionDraft } from "@/src/modules/finance/subscriptions/lib/subscription-form"
import { useSubscriptionSheetForm } from "@/src/modules/finance/subscriptions/hooks/use-subscription-sheet-form"
import { useSubscriptionSheetSubmit } from "@/src/modules/finance/subscriptions/hooks/use-subscription-sheet-submit"
import { SummarySection } from "@/src/shared/components/data-display/summary"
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

export function SubscriptionSheet({
  open,
  onOpenChange,
  subscription,
  draft,
  display,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  subscription: FinanceSubscription | null
  draft?: SubscriptionDraft
  display: FinanceMoneyDisplay
}) {
  const sheet = useSubscriptionSheetForm({
    open,
    onOpenChange,
    subscription,
    draft,
    display,
  })
  const { onSubmit, isPending } = useSubscriptionSheetSubmit({
    subscription,
    onOpenChange,
    handleSubmit: sheet.handleSubmit,
  })

  return (
    <>
      <Drawer open={open} onOpenChange={sheet.requestOpenChange}>
        <DrawerContent>
          <SheetHeader
            title={sheet.isEdit ? "Editar suscripción" : "Nueva suscripción"}
            description="Monto fijo, ciclo de facturación y próximo cobro."
            pending={isPending}
            actions={
              <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.subscription} />
            }
          />
          <SheetBody pending={isPending}>
            <SubscriptionBrandField
              name={sheet.name}
              logoUrl={sheet.logoUrl}
              onSelect={(brand) => {
                sheet.setValue("name", brand.name, { shouldDirty: true })
                sheet.setValue("domain", brand.domain, { shouldDirty: true })
              }}
            />

            <SummarySection title="Cobro" icon={RepeatIcon}>
              <SubscriptionChargeFields
                control={sheet.control}
                errors={sheet.errors}
                currency={sheet.currency}
                defaultCurrency={display.currency}
                isPending={isPending}
                amountEntry={sheet.amountEntry}
                onEntryModeChange={sheet.setAmountEntry}
                onPickCurrency={() => sheet.openPicker("currency")}
              />
              <SubscriptionBillingFields control={sheet.control} />
              <SubscriptionPaymentFields
                control={sheet.control}
                errors={sheet.errors}
                destination={sheet.destination}
                accounts={sheet.accounts}
                cards={sheet.cards}
                display={display}
                isPending={isPending}
                hasPaymentMethod={sheet.hasPaymentMethod}
                onPickDestination={() => sheet.openPicker("destination")}
              />
            </SummarySection>
            <SubscriptionDetailFields
              control={sheet.control}
              errors={sheet.errors}
              category={sheet.category}
              isPending={isPending}
              onPickCategory={() => sheet.openPicker("category")}
            />
          </SheetBody>
          <SubscriptionSheetFooter
            isPending={isPending}
            onCancel={() => sheet.requestOpenChange(false)}
            onSubmit={onSubmit}
          />
        </DrawerContent>
        <SubscriptionSheetPickers sheet={sheet} display={display} />
      </Drawer>

      {sheet.discardChangesDialog}
    </>
  )
}

function SubscriptionSheetFooter({
  isPending,
  onCancel,
  onSubmit,
}: {
  isPending: boolean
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
      <Button className="flex-1" onClick={onSubmit}>
        <SaveIcon className="size-4 shrink-0" />
        Guardar
      </Button>
    </DrawerFooter>
  )
}

function SubscriptionBrandField({
  name,
  logoUrl,
  onSelect,
}: {
  name: string
  logoUrl: string | null | undefined
  onSelect: (brand: BrandHit) => void
}) {
  return (
    <div className="flex items-center gap-3">
      <BrandLogo name={name || "Suscripción"} logoUrl={logoUrl} size={44} />
      <div className="min-w-0 flex-1">
        <BrandPicker onSelect={onSelect} />
      </div>
    </div>
  )
}

function SubscriptionSheetPickers({
  sheet,
  display,
}: {
  sheet: ReturnType<typeof useSubscriptionSheetForm>
  display: FinanceMoneyDisplay
}) {
  return (
    <>
      <FinanceCurrencyPickerSheet
        open={sheet.picker === "currency"}
        onOpenChange={sheet.closeHandlerFor("currency")}
        value={sheet.currency || display.currency}
        onSelect={(next) =>
          sheet.setValue("currency", next, {
            shouldDirty: true,
            shouldValidate: true,
          })
        }
      />

      <DestinationPickerSheet
        open={sheet.picker === "destination"}
        onOpenChange={sheet.closeHandlerFor("destination")}
        institutions={sheet.institutions}
        accounts={sheet.accounts}
        cards={sheet.cards}
        display={display}
        onSelect={sheet.selectDestination}
      />

      <CategoryPickerSheet
        open={sheet.picker === "category"}
        onOpenChange={sheet.closeHandlerFor("category")}
        categories={sheet.categories}
        categoryType="EXPENSE"
        onSelect={(next) =>
          sheet.setValue("categoryId", next, { shouldDirty: true })
        }
      />
    </>
  )
}
