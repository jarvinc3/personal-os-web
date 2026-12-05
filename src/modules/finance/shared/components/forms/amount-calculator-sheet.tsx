"use client"

import {
  applyCalculatorKey,
  calculatorCommitValue,
  calculatorHeadline,
  createCalculatorState,
  formatCalculatorHeadline,
  isCalculatorOp,
  type CalculatorKey,
  type CalculatorState,
} from "@/src/modules/finance/shared/lib/money/amount-calculator"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import { ButtonGroup } from "@/src/shared/components/ui/button-group"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { cn } from "@/src/shared/lib/utils"
import { CheckIcon, DeleteIcon, XIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

type AmountCalculatorSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  amount: string
  currency: string
  onCommit: (amount: string) => void
}

const KEY_ROWS: CalculatorKey[][] = [
  ["C", "%", "÷", "×"],
  ["7", "8", "9", "-"],
  ["4", "5", "6", "+"],
  ["1", "2", "3"],
  [".", "0", "backspace"],
]

export function AmountCalculatorSheet({
  open,
  onOpenChange,
  amount,
  currency,
  onCommit,
}: AmountCalculatorSheetProps) {
  const locale = useFormatLocale()
  const [state, setState] = useState<CalculatorState>(() =>
    createCalculatorState(amount)
  )
  const amountRef = useRef(amount)

  useEffect(() => {
    amountRef.current = amount
  }, [amount])

  useEffect(() => {
    if (!open) {
      return
    }
    setState(createCalculatorState(amountRef.current))
  }, [open])

  function commitAndClose() {
    onCommit(calculatorCommitValue(state))
    onOpenChange(false)
  }

  function press(key: CalculatorKey) {
    setState((current) => applyCalculatorKey(current, key))
  }

  const preview = formatFinanceMoney(calculatorCommitValue(state), {
    currency: currency || "USD",
    showCents: true,
    compactNumbers: false,
    locale,
  })

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader title="Cantidad" />
        <SheetBody>
          <div className="flex flex-col items-end gap-1 px-1">
            <p className="max-w-full text-right text-3xl leading-tight font-semibold wrap-break-word tabular-nums">
              {formatCalculatorHeadline(calculatorHeadline(state), locale)}
            </p>
            <p className="text-sm text-muted-foreground tabular-nums">
              {preview}
            </p>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {KEY_ROWS.slice(0, 3).map((row) =>
              row.map((key) => (
                <CalcKey key={key} calculatorKey={key} onPress={press} />
              ))
            )}
            {KEY_ROWS[3]?.map((key) => (
              <CalcKey key={key} calculatorKey={key} onPress={press} />
            ))}
            <Button
              type="button"
              aria-label="="
              className="row-span-2 h-auto rounded-2xl text-2xl"
              onClick={() => press("=")}
            >
              =
            </Button>
            {KEY_ROWS[4]?.map((key) => (
              <CalcKey key={key} calculatorKey={key} onPress={press} />
            ))}
          </div>
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <ButtonGroup className="w-full">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              <XIcon aria-hidden="true" />
              Cancelar
            </Button>
            <Button type="button" className="flex-1" onClick={commitAndClose}>
              <CheckIcon aria-hidden="true" />
              Usar resultado
            </Button>
          </ButtonGroup>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

function CalcKey({
  calculatorKey,
  onPress,
}: {
  calculatorKey: CalculatorKey
  onPress: (key: CalculatorKey) => void
}) {
  const label =
    calculatorKey === "backspace" ? (
      <DeleteIcon className="size-5" />
    ) : (
      calculatorKey
    )
  const ariaLabel =
    calculatorKey === "backspace"
      ? "Borrar"
      : calculatorKey === "C"
        ? "Limpiar"
        : calculatorKey === "%"
          ? "Porcentaje"
          : calculatorKey
  const isCommand =
    isCalculatorOp(calculatorKey) ||
    calculatorKey === "C" ||
    calculatorKey === "%" ||
    calculatorKey === "backspace"
  return (
    <Button
      type="button"
      variant={isCommand ? "secondary" : "outline"}
      aria-label={ariaLabel}
      className={cn(
        "h-14 rounded-2xl text-lg",
        isCommand && "bg-muted text-foreground hover:bg-muted/80"
      )}
      onClick={() => onPress(calculatorKey)}
    >
      {label}
    </Button>
  )
}
