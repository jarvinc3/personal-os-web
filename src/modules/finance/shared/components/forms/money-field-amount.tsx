"use client"

import type { RefObject } from "react"

import {
  formatAmountInput,
  parseAmountInput,
} from "@/src/modules/finance/shared/lib/money/money"
import { MoneyFieldEntryToggle } from "@/src/modules/finance/shared/components/forms/money-field-entry-toggle"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/src/shared/components/ui/input-group"
import { cn } from "@/src/shared/lib/utils"

export type FinanceMoneyFieldVariant = "hero" | "compact"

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

type MoneyFieldAmountProps = {
  inputId: string
  inputRef: RefObject<HTMLInputElement | null>
  label: string
  variant: FinanceMoneyFieldVariant
  amount: string
  amountSymbol: string | null
  amountError?: string
  disabled?: boolean
  isCalculator: boolean
  locale: string
  onAmountChange: (value: string) => void
  onAmountBlur?: () => void
  onOpenCalculator: () => void
  onToggleEntryMode: () => void
}

export function MoneyFieldAmount({
  inputId,
  inputRef,
  label,
  variant,
  amount,
  amountSymbol,
  amountError,
  disabled,
  isCalculator,
  locale,
  onAmountChange,
  onAmountBlur,
  onOpenCalculator,
  onToggleEntryMode,
}: MoneyFieldAmountProps) {
  const styles = AMOUNT_FIELD_VARIANT_STYLES[variant]

  return (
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
          inputMode={isCalculator ? "none" : "decimal"}
          autoComplete="off"
          readOnly={isCalculator}
          ref={inputRef}
          className={cn(
            "font-semibold tabular-nums",
            styles.input,
            isCalculator && "cursor-pointer"
          )}
          value={formatAmountInput(amount, locale)}
          onChange={(event) =>
            onAmountChange(parseAmountInput(event.target.value, locale))
          }
          onBlur={onAmountBlur}
          onClick={isCalculator ? onOpenCalculator : undefined}
          placeholder="0.00"
          disabled={disabled}
          aria-invalid={amountError ? true : undefined}
        />
        <InputGroupAddon align="inline-end">
          <MoneyFieldEntryToggle
            isCalculator={isCalculator}
            disabled={disabled}
            size={styles.buttonSize}
            onToggle={onToggleEntryMode}
          />
        </InputGroupAddon>
      </InputGroup>
      {amountError ? <FieldError>{amountError}</FieldError> : null}
    </Field>
  )
}
