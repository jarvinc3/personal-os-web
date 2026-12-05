"use client"

import { CurrencyTriggerLabel } from "@/src/modules/finance/shared/components/currency-flag"
import { AmountCalculatorSheet } from "@/src/modules/finance/shared/components/forms/amount-calculator-sheet"
import {
  formatAmountInput,
  narrowCurrencySymbol,
  parseAmountInput,
} from "@/src/modules/finance/shared/lib/money/money"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { Button } from "@/src/shared/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/src/shared/components/ui/input-group"
import { cn } from "@/src/shared/lib/utils"
import { usePicker } from "@/src/shared/hooks/use-picker"
import { CalculatorIcon, KeyboardIcon } from "lucide-react"
import { useId, useImperativeHandle, useRef, useState } from "react"
import type { RefObject } from "react"

type AmountEntryMode = "keyboard" | "calculator"

type FinanceMoneyFieldVariant = "hero" | "compact"

type AmountFieldVariantStyle = {
  /** Alto y radio del InputGroup. */
  group: string
  /** Clases de la etiqueta; sin valor usa la del FieldLabel. */
  label?: string
  symbol?: string
  input?: string
  /** El botón de la calculadora tiene que caber en el alto del grupo. */
  buttonSize: "icon-xs" | "icon-sm"
}

const CALCULATOR_PICKER = "calculator"
const NO_PICKER = "none"

/** El monto es el campo principal del formulario o uno más entre varios. */
const AMOUNT_FIELD_VARIANT_STYLES: Record<
  FinanceMoneyFieldVariant,
  AmountFieldVariantStyle
> = {
  hero: {
    group: "h-14 rounded-2xl",
    label: "text-sm text-muted-foreground",
    symbol: "pl-2 text-3xl",
    input: "px-4 text-3xl",
    buttonSize: "icon-sm",
  },
  compact: {
    group: "rounded-2xl",
    buttonSize: "icon-xs",
  },
}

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
  entryMode?: AmountEntryMode
  onEntryModeChange?: (mode: AmountEntryMode) => void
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
    useState<AmountEntryMode>("keyboard")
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
  const styles = AMOUNT_FIELD_VARIANT_STYLES[variant]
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

  function changeEntryMode(next: AmountEntryMode) {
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
        <Field
          data-invalid={amountError ? true : undefined}
          className="w-auto min-w-0 flex-1 gap-1"
        >
          <FieldLabel htmlFor={inputId} className={cn(styles.label)}>
            {label}
          </FieldLabel>
          <InputGroup className={styles.group}>
            {amountSymbol ? (
              <InputGroupAddon align="inline-start">
                <InputGroupText
                  className={cn("font-semibold tabular-nums", styles.symbol)}
                >
                  {amountSymbol}
                </InputGroupText>
              </InputGroupAddon>
            ) : null}
            <InputGroupInput
              id={inputId}
              inputMode={usingCalculator ? "none" : "decimal"}
              autoComplete="off"
              readOnly={usingCalculator}
              ref={inputRef}
              className={cn(
                "font-semibold tabular-nums",
                styles.input,
                usingCalculator && "cursor-pointer"
              )}
              value={formatAmountInput(amount, locale)}
              onChange={(event) =>
                onAmountChange(parseAmountInput(event.target.value, locale))
              }
              onBlur={onAmountBlur}
              onClick={usingCalculator ? openCalculator : undefined}
              placeholder="0.00"
              disabled={disabled}
              aria-invalid={amountError ? true : undefined}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size={styles.buttonSize}
                disabled={disabled}
                aria-pressed={usingCalculator}
                aria-label={
                  usingCalculator ? "Usar teclado" : "Abrir calculadora"
                }
                onMouseDown={(event) => event.preventDefault()}
                onClick={toggleEntryMode}
              >
                {usingCalculator ? <CalculatorIcon /> : <KeyboardIcon />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {amountError ? <FieldError>{amountError}</FieldError> : null}
        </Field>

        {showsCurrencyButton ? (
          <Field
            data-invalid={currencyError ? true : undefined}
            className="w-auto shrink-0 gap-1 *:w-auto"
          >
            <FieldLabel className="text-sm text-muted-foreground">
              Moneda
            </FieldLabel>
            <Button
              type="button"
              variant="outline"
              className="h-14 rounded-2xl px-3 text-base"
              disabled={disabled}
              onMouseDown={(event) => event.preventDefault()}
              onClick={onCurrencyPress}
            >
              <CurrencyTriggerLabel code={currency ?? ""} />
            </Button>
            {currencyError ? <FieldError>{currencyError}</FieldError> : null}
          </Field>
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
