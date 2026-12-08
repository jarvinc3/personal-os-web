"use client"

import { useId, useImperativeHandle, useRef, useState } from "react"
import type { RefObject } from "react"

import { AmountCalculatorSheet } from "@/src/modules/finance/shared/components/forms/amount-calculator-sheet"
import { MoneyFieldAmount } from "@/src/modules/finance/shared/components/forms/money-field-amount"
import { MoneyFieldCurrency } from "@/src/modules/finance/shared/components/forms/money-field-currency"
import type { FinanceMoneyFieldVariant } from "@/src/modules/finance/shared/components/forms/money-field-amount"
import { narrowCurrencySymbol } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceAmountEntryMode } from "@/src/modules/finance/shared/hooks/money/use-finance-amount-entry"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { FieldGroup } from "@/src/shared/components/ui/field"
import { cn } from "@/src/shared/lib/utils"
import { usePicker } from "@/src/shared/hooks/use-picker"

const CALCULATOR_PICKER = "calculator"
const NO_PICKER = "none"

export type FinanceMoneyFieldHandle = {
  focusAmount: () => void
}

type FinanceMoneyFieldProps = {
  amount: string
  onAmountChange: (value: string) => void
  /** El commit de la calculadora sí valida de inmediato. */
  onAmountCommit: (value: string) => void
  onAmountBlur?: () => void
  amountError?: string
  label?: string
  /** Presentación del campo: el monto principal del formulario o uno más. */
  variant?: FinanceMoneyFieldVariant
  disabled?: boolean
  /** Clave del monto en la ruta de la calculadora; distinta por monto visible. */
  calculatorKey: string
  /** Moneda cuyo símbolo se dibuja antes del monto. */
  currency?: string
  /** Cuando existe, un botón al lado abre el selector de moneda. */
  onCurrencyPress?: () => void
  currencyError?: string
  /** Modo persistido del usuario; si falta, el campo lo maneja solo. */
  entryMode?: FinanceAmountEntryMode
  onEntryModeChange?: (mode: FinanceAmountEntryMode) => void
  /** Permite pedir el foco desde el flujo guiado. */
  fieldRef?: RefObject<FinanceMoneyFieldHandle | null>
}

export function FinanceMoneyField({
  amount,
  onAmountChange,
  onAmountCommit,
  onAmountBlur,
  amountError,
  label = "Cantidad",
  variant = "hero",
  disabled,
  calculatorKey,
  currency,
  onCurrencyPress,
  currencyError,
  entryMode,
  onEntryModeChange,
  fieldRef,
}: FinanceMoneyFieldProps) {
  const [localEntryMode, setLocalEntryMode] =
    useState<FinanceAmountEntryMode>("keyboard")
  const { picker, openPicker, closeHandlerFor } = usePicker<string>(NO_PICKER)
  const calculatorPickerKey = `${CALCULATOR_PICKER}-${calculatorKey}`
  const activeEntryMode = entryMode ?? localEntryMode
  const usingCalculator = activeEntryMode === "calculator"
  const showsCurrencyButton = Boolean(onCurrencyPress)
  const amountSymbol = currency
    ? narrowCurrencySymbol(currency)?.trim() || null
    : null
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const locale = useFormatLocale()

  useImperativeHandle(
    fieldRef,
    () => ({
      focusAmount() {
        if (usingCalculator) {
          openPicker(calculatorPickerKey)
          return
        }
        inputRef.current?.focus()
      },
    }),
    [usingCalculator, openPicker, calculatorPickerKey]
  )

  function changeEntryMode(next: FinanceAmountEntryMode) {
    setLocalEntryMode(next)
    onEntryModeChange?.(next)
  }

  function openCalculator() {
    changeEntryMode("calculator")
    openPicker(calculatorPickerKey)
  }

  function toggleEntryMode() {
    if (usingCalculator) {
      changeEntryMode("keyboard")
      closeHandlerFor(calculatorPickerKey)(false)
      return
    }
    openCalculator()
  }

  return (
    <>
      <FieldGroup className={cn("gap-2", showsCurrencyButton && "flex-row")}>
        <MoneyFieldAmount
          inputId={inputId}
          inputRef={inputRef}
          label={label}
          variant={variant}
          amount={amount}
          amountSymbol={amountSymbol}
          amountError={amountError}
          disabled={disabled}
          isCalculator={usingCalculator}
          locale={locale}
          onAmountChange={onAmountChange}
          onAmountBlur={onAmountBlur}
          onOpenCalculator={openCalculator}
          onToggleEntryMode={toggleEntryMode}
        />

        {onCurrencyPress ? (
          <MoneyFieldCurrency
            currency={currency ?? ""}
            currencyError={currencyError}
            disabled={disabled}
            onCurrencyPress={onCurrencyPress}
          />
        ) : null}
      </FieldGroup>

      <AmountCalculatorSheet
        open={picker === calculatorPickerKey}
        onOpenChange={closeHandlerFor(calculatorPickerKey)}
        amount={amount}
        currency={currency ?? ""}
        onCommit={onAmountCommit}
      />
    </>
  )
}
