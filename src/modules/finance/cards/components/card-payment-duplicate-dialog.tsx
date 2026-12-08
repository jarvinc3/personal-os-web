"use client"

import {
  CalendarIcon,
  CoinsIcon,
  PlusIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"

import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows/account-product-row"
import { CardProductRow } from "@/src/modules/finance/shared/components/product-rows/card-product-row"
import {
  cardPaymentDuplicateDateLabel,
  type CardPaymentDuplicateDialog as PendingCardPaymentDuplicate,
} from "@/src/modules/finance/shared/lib/instruments/cards/card-payment-duplicate"
import {
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  AlertDialog,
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
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { Spinner } from "@/src/shared/components/ui/spinner"

type CardPaymentDuplicateDialogProps = {
  duplicate: PendingCardPaymentDuplicate
  record: {
    card: FinanceCard
    accounts: readonly FinanceAccount[]
    sourceAccount: FinanceAccount | null
  }
  presentation: {
    display: FinanceMoneyDisplay
    timeZone: string
  }
  actions: {
    isPending: boolean
    onCancel: () => void
    onConfirm: () => void
  }
}

export function CardPaymentDuplicateDialog({
  duplicate,
  record,
  presentation,
  actions,
}: CardPaymentDuplicateDialogProps) {
  return (
    <AlertDialog
      open={duplicate !== null}
      onOpenChange={(open) => {
        if (!open && !actions.isPending) {
          actions.onCancel()
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-muted text-muted-foreground">
            <TriangleAlertIcon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>Ya hay un pago parecido</AlertDialogTitle>
          <AlertDialogDescription>
            Ese pago llegó por correo y todavía no está registrado a mano. Si
            continúas, quedan dos pagos con los mismos datos.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {duplicate ? (
          <div className="flex flex-col gap-2">
            <div className="flex flex-col">
              <Item variant="plain" className="border-b border-border/60">
                <ItemMedia variant="icon">
                  <CoinsIcon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>Monto</ItemTitle>
                </ItemContent>
                <ItemActions>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatFinanceMoney(duplicate.candidate.amount, {
                      ...presentation.display,
                      currency: duplicate.candidate.currency ?? "",
                    })}
                  </span>
                </ItemActions>
              </Item>
              <Item variant="plain">
                <ItemMedia variant="icon">
                  <CalendarIcon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>Fecha</ItemTitle>
                </ItemContent>
                <ItemActions>
                  <span className="text-sm font-semibold tabular-nums">
                    {cardPaymentDuplicateDateLabel(duplicate.candidate, {
                      timeZone: presentation.timeZone,
                      locale: presentation.display.locale,
                    }) ?? "—"}
                  </span>
                </ItemActions>
              </Item>
            </div>
            <div className="flex flex-col gap-1">
              <span className="px-1 text-xs text-muted-foreground">
                Cuenta de origen
              </span>
              {record.sourceAccount ? (
                <AccountProductRow
                  account={record.sourceAccount}
                  display={presentation.display}
                  variant="compact"
                />
              ) : null}
            </div>
            <div className="flex flex-col gap-1">
              <span className="px-1 text-xs text-muted-foreground">
                Tarjeta
              </span>
              <CardProductRow
                card={record.card}
                accounts={record.accounts}
                display={presentation.display}
                variant="compact"
              />
            </div>
          </div>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={actions.isPending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <Button
            disabled={actions.isPending}
            onClick={() => void actions.onConfirm()}
          >
            {actions.isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <PlusIcon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {actions.isPending ? "Registrando..." : "Registrar igual"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
