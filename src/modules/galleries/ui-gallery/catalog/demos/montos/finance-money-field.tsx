import { useState } from "react"

import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import { GALLERY_AMOUNTS } from "@/src/modules/galleries/ui-gallery/fixtures/values"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

function MoneyFieldDemo() {
  const [amount, setAmount] = useState("1850.00")

  return (
    <div className="flex w-full flex-col gap-3">
      <FinanceMoneyField
        calculatorKey="gallery-amount"
        amount={amount}
        onAmountChange={setAmount}
        onAmountCommit={setAmount}
        currency="DOP"
      />
      <FinanceMoneyField
        calculatorKey="gallery-negative"
        amount="-1850.00"
        currency="DOP"
        onAmountChange={() => {}}
        onAmountCommit={() => {}}
        amountError="El monto no puede ser negativo"
      />
      <FinanceMoneyField
        calculatorKey="gallery-zero"
        amount="0.00"
        currency="DOP"
        onAmountChange={() => {}}
        onAmountCommit={() => {}}
        disabled
      />
    </div>
  )
}

export const financeMoneyFieldDemos: readonly GalleryDemoItem[] = [
  {
    label: "Normal, con error y deshabilitado",
    code: `
const [amount, setAmount] = useState("1850.00")

<div className="flex w-full flex-col gap-3">
  <FinanceMoneyField
    calculatorKey="gallery-amount"
    amount={amount}
    onAmountChange={setAmount}
    onAmountCommit={setAmount}
    currency="DOP"
  />
  <FinanceMoneyField
    calculatorKey="gallery-negative"
    amount="-1850.00"
    currency="DOP"
    onAmountChange={() => {}}
    onAmountCommit={() => {}}
    amountError="El monto no puede ser negativo"
  />
  <FinanceMoneyField
    calculatorKey="gallery-zero"
    amount="0.00"
    currency="DOP"
    onAmountChange={() => {}}
    onAmountCommit={() => {}}
    disabled
  />
</div>
`,
    node: <MoneyFieldDemo />,
  },
]

export const financeMoneyFieldVariantDemos: GalleryVariantGroupDemos = {
  variant: [
    {
      label: "hero",
      node: (
        <FinanceMoneyField
          calculatorKey="variant-hero"
          amount="1850.00"
          onAmountChange={() => {}}
          onAmountCommit={() => {}}
          currency="DOP"
        />
      ),
    },
    {
      label: "compact",
      node: (
        <FinanceMoneyField
          variant="compact"
          calculatorKey="variant-compact"
          amount="1850.00"
          onAmountChange={() => {}}
          onAmountCommit={() => {}}
          currency="DOP"
        />
      ),
    },
  ],
  entryMode: [
    {
      label: "keyboard",
      node: (
        <FinanceMoneyField
          calculatorKey="variant-keyboard"
          amount={GALLERY_AMOUNTS.expense}
          onAmountChange={() => {}}
          onAmountCommit={() => {}}
          entryMode="keyboard"
        />
      ),
    },
    {
      label: "calculator",
      node: (
        <FinanceMoneyField
          calculatorKey="variant-calculator"
          amount={GALLERY_AMOUNTS.expense}
          onAmountChange={() => {}}
          onAmountCommit={() => {}}
          entryMode="calculator"
        />
      ),
    },
  ],
  states: [
    {
      label: "normal",
      node: (
        <FinanceMoneyField
          calculatorKey="variant-normal"
          amount="1850.00"
          onAmountChange={() => {}}
          onAmountCommit={() => {}}
          currency="DOP"
        />
      ),
    },
    {
      label: "invalid",
      node: (
        <FinanceMoneyField
          calculatorKey="variant-invalid"
          amount="-1850.00"
          currency="DOP"
          onAmountChange={() => {}}
          onAmountCommit={() => {}}
          amountError="El monto no puede ser negativo"
        />
      ),
    },
    {
      label: "disabled",
      node: (
        <FinanceMoneyField
          calculatorKey="variant-disabled"
          amount="0.00"
          currency="DOP"
          onAmountChange={() => {}}
          onAmountCommit={() => {}}
          disabled
        />
      ),
    },
  ],
}
