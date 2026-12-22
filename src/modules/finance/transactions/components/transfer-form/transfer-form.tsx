"use client"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { TransferDetailsSection } from "@/src/modules/finance/transactions/components/transfer-form/transfer-details-section"
import { TransferFormSheets } from "@/src/modules/finance/transactions/components/transfer-form/transfer-form-sheets"
import { TransferImportSection } from "@/src/modules/finance/transactions/components/transfer-form/transfer-import-section"
import { TransferRouteSection } from "@/src/modules/finance/transactions/components/transfer-form/transfer-route-section"
import { useTransferForm } from "@/src/modules/finance/transactions/hooks/use-transfer-form"
import { FormShell } from "@/src/shared/components/forms/form-shell"

type TransferFormProps = {
  defaultCurrency: string
  defaultAccountId?: string | null
  enabled: boolean
  display: FinanceMoneyDisplay
  transfer?: FinanceTransaction | null
  onDone: () => void
}

export function TransferForm({
  defaultCurrency,
  defaultAccountId = null,
  enabled,
  display,
  transfer = null,
  onDone,
}: TransferFormProps) {
  const form = useTransferForm({
    defaultCurrency,
    defaultAccountId,
    enabled,
    display,
    transfer,
    onDone,
  })

  return (
    <>
      <FormShell
        onSubmit={form.onSubmit}
        submitLabel={form.isEdit ? "Guardar" : "Transferir"}
        isSubmitting={form.isSubmitting}
        submitDisabled={!form.canSave}
      >
        <TransferRouteSection
          fromTarget={form.fx.fromTarget}
          toTarget={form.fx.toTarget}
          accounts={form.targets.accounts}
          cards={form.targets.cards}
          display={display}
          disabled={!form.targets.canTransfer}
          destinationError={form.errors.toTarget?.message}
          onOpenFrom={() => form.openPicker("from")}
          onOpenTo={() => form.openPicker("to")}
        />

        <TransferImportSection
          form={{ control: form.control, errors: form.errors }}
          amount={{
            currency: form.fx.currency,
            defaultCurrency,
            entryMode: form.amountEntry,
            onEntryModeChange: form.setAmountEntry,
            fieldRef: form.amountFieldRef,
            onCommit: () => void form.trigger("amount"),
            onCurrencyPress: () => form.openPicker("currency"),
          }}
          statusSwitchId={form.statusSwitchId}
          fx={{
            destinationCurrency: form.fx.crossCurrency
              ? form.fx.destinationCurrency
              : null,
            sourceCurrency: form.fx.sourceCurrency,
            marketRate: form.fx.marketRate,
            receivedPreview: form.fx.receivedPreview,
            display,
            onRateChange: form.fx.markRateTouched,
            onReceivedCommit: () => void form.trigger("receivedAmount"),
          }}
        />

        <TransferDetailsSection
          control={form.control}
          errors={form.errors}
          destinationPendingId={form.destinationPendingId}
        />

        {!form.targets.canTransfer && form.targets.targetsReady ? (
          <p className="text-sm text-muted-foreground">
            Necesitas una cuenta de origen y un destino distinto.
          </p>
        ) : null}
      </FormShell>

      <TransferFormSheets
        picker={form.picker}
        closeHandlerFor={form.closeHandlerFor}
        institutions={form.targets.institutions}
        accounts={form.targets.accounts}
        cards={form.targets.cards}
        display={display}
        currency={form.fx.currency}
        defaultCurrency={defaultCurrency}
        excludeTarget={form.excludeTarget}
        isEdit={form.isEdit}
        guidedStep={form.guidedStep}
        onSelectTarget={form.selectTarget}
        onSelectCurrency={form.selectCurrency}
      />
    </>
  )
}
