"use client"

import { SaveIcon, XIcon } from "lucide-react"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceSubscription } from "@/src/modules/finance/shared/types/entities.types"
import { SubscriptionPaymentFields } from "@/src/modules/finance/subscriptions/components/detail/subscription-payment-fields"
import { useSubscriptionPaymentForm } from "@/src/modules/finance/subscriptions/hooks/use-subscription-payment-form"
import { SheetHelpAction } from "@/src/modules/help"
import { FieldDescription } from "@/src/shared/components/ui/field"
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

type SubscriptionPaymentSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  subscription: FinanceSubscription
}

export function SubscriptionPaymentSheet({
  open,
  onOpenChange,
  subscription,
}: SubscriptionPaymentSheetProps) {
  const form = useSubscriptionPaymentForm({ subscription, onOpenChange })

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Registrar pago"
          description={
            form.paymentTargetName
              ? `Crea el gasto en ${form.paymentTargetName} y avanza el cobro.`
              : "Asigna una cuenta o tarjeta para continuar."
          }
          pending={form.saving}
          actions={
            <SheetHelpAction
              sheetKey={FINANCE_SHEET_KEYS.subscriptionPayment}
            />
          }
        />
        <SheetBody pending={form.saving}>
          <SubscriptionPaymentFields
            form={form}
            currency={subscription.currency}
          />
          <FieldDescription className="text-xs">
            {form.paymentTarget
              ? "Se crea el gasto y se avanza el próximo cobro."
              : "Asigna una cuenta o tarjeta a la suscripción para registrar el pago."}
          </FieldDescription>
        </SheetBody>
        {!form.saving ? (
          <DrawerFooter className={SHEET_FOOTER_CLASS}>
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </Button>
            <Button
              className="flex-1"
              disabled={form.saving || !form.paymentTarget}
              onClick={form.onSubmit}
            >
              {form.saving ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <SaveIcon className="size-4 shrink-0" />
              )}
              {form.saving ? "Guardando…" : "Guardar"}
            </Button>
          </DrawerFooter>
        ) : null}
      </DrawerContent>
    </Drawer>
  )
}
