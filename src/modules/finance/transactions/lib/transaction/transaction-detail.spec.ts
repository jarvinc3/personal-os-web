import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"

import {
  canConfirmTransaction,
  canUnlockConfirmedTransaction,
  transactionDetailAccentColor,
  transactionDetailActions,
  transactionDetailCardTone,
  transactionDetailToneToken,
  transactionEditHref,
  transactionProduct,
  transactionTypeLabel,
  transferStatusCopy,
} from "./transaction-detail.ts"

function transaction(
  overrides: Partial<FinanceTransaction>
): FinanceTransaction {
  return {
    id: "tx-1",
    type: "DEBIT",
    status: "CONFIRMED",
    editable: "METADATA",
    amount: "10",
    currency: "DOP",
    ledgerAmount: "10",
    ledgerCurrency: "DOP",
    amountBaseCurrency: "10",
    exchangeRate: null,
    accountId: "acc-1",
    accountName: "Cuenta",
    cardId: null,
    cardName: null,
    categoryId: null,
    merchant: null,
    notes: null,
    source: "MANUAL",
    transactionDate: "2026-10-20T12:00:00.000Z",
    description: null,
    transferGroupId: null,
    transferToAccountId: null,
    transferToAccountName: null,
    transferToCardId: null,
    transferToCardName: null,
    ...overrides,
  }
}

describe("transaction detail colors", () => {
  it("gives the page header an accent hex per movement type", () => {
    assert.equal(
      transactionDetailAccentColor(transaction({ type: "DEBIT" })),
      "#b91c1c"
    )
    assert.equal(
      transactionDetailAccentColor(transaction({ type: "CREDIT" })),
      "#15803d"
    )
    assert.equal(
      transactionDetailAccentColor(transaction({ type: "TRANSFER" })),
      "#0369a1"
    )
    assert.equal(
      transactionDetailAccentColor(transaction({ type: "CARD_PAYMENT" })),
      "#0369a1"
    )
    assert.equal(
      transactionDetailAccentColor(transaction({ type: "ADJUSTMENT" })),
      "#b45309"
    )
    assert.equal(
      transactionDetailAccentColor(
        transaction({ type: "UNKNOWN" as FinanceTransaction["type"] })
      ),
      "#1B4332"
    )
  })

  it("maps each type to its semantic CSS token", () => {
    assert.equal(
      transactionDetailToneToken(transaction({ type: "DEBIT" })),
      "var(--destructive)"
    )
    assert.equal(
      transactionDetailToneToken(transaction({ type: "CREDIT" })),
      "var(--success)"
    )
    assert.equal(
      transactionDetailToneToken(transaction({ type: "TRANSFER" })),
      "var(--info)"
    )
    assert.equal(
      transactionDetailToneToken(transaction({ type: "CARD_PAYMENT" })),
      "var(--info)"
    )
    assert.equal(
      transactionDetailToneToken(transaction({ type: "ADJUSTMENT" })),
      "var(--warning)"
    )
    assert.equal(
      transactionDetailToneToken(
        transaction({ type: "UNKNOWN" as FinanceTransaction["type"] })
      ),
      "var(--muted-foreground)"
    )
  })
})

const category: FinanceCategory = {
  id: "cat-1",
  name: "Súper",
  icon: "🛒",
  color: "#16A34A",
  parentId: null,
  isSystem: false,
  type: "EXPENSE",
  createdAt: "2026-10-01T00:00:00.000Z",
}

const subcategory: FinanceCategory = {
  ...category,
  id: "cat-child",
  name: "Frutas",
  color: null,
  parentId: category.id,
}

describe("transactionDetailCardTone", () => {
  it("usa el color de la categoría asignada", () => {
    assert.equal(
      transactionDetailCardTone(transaction({ categoryId: category.id }), [
        category,
      ]),
      "#16A34A"
    )
  })

  it("hereda el color del padre cuando la subcategoría no tiene color", () => {
    assert.equal(
      transactionDetailCardTone(transaction({ categoryId: subcategory.id }), [
        category,
        subcategory,
      ]),
      "#16A34A"
    )
  })

  it("sin categoría cae al tono del tipo de movimiento", () => {
    assert.equal(
      transactionDetailCardTone(transaction({ type: "DEBIT" }), [category]),
      "var(--destructive)"
    )
  })

  it("una transferencia conserva el tono del tipo aunque tenga categoría", () => {
    assert.equal(
      transactionDetailCardTone(
        transaction({
          type: "TRANSFER",
          transferGroupId: "tg-1",
          categoryId: category.id,
        }),
        [category]
      ),
      "var(--info)"
    )
  })
})

describe("transactionTypeLabel", () => {
  it("translates known types and keeps unknown ones", () => {
    assert.equal(transactionTypeLabel("TRANSFER"), "Transferencia")
    assert.equal(transactionTypeLabel("CARD_PAYMENT"), "Pago de tarjeta")
    assert.equal(transactionTypeLabel("SOMETHING"), "SOMETHING")
  })
})

describe("transferStatusCopy", () => {
  it("keeps transfer copy and names card payments", () => {
    assert.deepEqual(transferStatusCopy(transaction({ type: "TRANSFER" })), {
      confirmed: "Transferencia confirmada",
      pending: "Transferencia marcada como pendiente",
      unlocked: "Transferencia desbloqueada para editar",
      reversed: "Transferencia reversada",
    })
    assert.deepEqual(
      transferStatusCopy(transaction({ type: "CARD_PAYMENT" })),
      {
        confirmed: "Pago de tarjeta confirmado",
        pending: "Pago de tarjeta marcado como pendiente",
        unlocked: "Pago de tarjeta desbloqueado para editar",
        reversed: "Pago de tarjeta reversado",
      }
    )
  })
})

describe("transactionEditHref", () => {
  it("routes a transfer to its edit form and a card payment nowhere", () => {
    assert.equal(
      transactionEditHref(transaction({ type: "TRANSFER" })),
      "/finance/transfers/tx-1/edit"
    )
    assert.equal(
      transactionEditHref(
        transaction({ type: "CARD_PAYMENT", transferGroupId: "tg-card" })
      ),
      null
    )
    assert.equal(
      transactionEditHref(transaction({ type: "DEBIT" })),
      "/finance/transactions/tx-1/edit"
    )
  })
})

describe("transaction detail actions", () => {
  it("only confirms a pending movement", () => {
    assert.equal(
      canConfirmTransaction(transaction({ status: "PENDING" })),
      true
    )
    assert.equal(
      canConfirmTransaction(transaction({ status: "CONFIRMED" })),
      false
    )
  })

  it("unlocks a confirmed movement but not a pending one", () => {
    assert.equal(
      canUnlockConfirmedTransaction(transaction({ status: "CONFIRMED" })),
      true
    )
    assert.equal(
      canUnlockConfirmedTransaction(
        transaction({ status: "PENDING", editable: "FULL" })
      ),
      false
    )
  })

  it("offers Confirmar in the menu of a pending movement", () => {
    assert.deepEqual(
      transactionDetailActions(
        transaction({ status: "PENDING", editable: "FULL" })
      ),
      ["edit", "confirm", "delete"]
    )
  })

  it("drops Confirmar once the movement is confirmed", () => {
    assert.deepEqual(transactionDetailActions(transaction({})), [
      "edit",
      "unconfirm",
      "reverse",
      "delete",
    ])
  })

  it("offers Confirmar for a pending transfer and edits it as a transfer", () => {
    assert.deepEqual(
      transactionDetailActions(
        transaction({ type: "TRANSFER", status: "PENDING", editable: "NOTES" })
      ),
      ["edit", "confirm", "delete"]
    )
  })

  it("does not offer Editar for a card payment", () => {
    assert.deepEqual(
      transactionDetailActions(
        transaction({
          type: "CARD_PAYMENT",
          status: "PENDING",
          editable: "FULL",
          transferGroupId: "tg-card",
        })
      ),
      ["confirm", "delete"]
    )
    assert.deepEqual(
      transactionDetailActions(
        transaction({
          type: "CARD_PAYMENT",
          status: "CONFIRMED",
          editable: "METADATA",
          transferGroupId: "tg-card",
        })
      ),
      ["unconfirm", "reverse", "delete"]
    )
  })

  it("leaves only Eliminar on a reversed movement", () => {
    assert.deepEqual(
      transactionDetailActions(
        transaction({ status: "REVERSED", editable: "NONE" })
      ),
      ["delete"]
    )
  })
})

const account: FinanceAccount = {
  id: "acc-1",
  institutionId: "inst-1",
  institutionName: "Banco",
  institutionLogoUrl: null,
  name: "Ahorros",
  type: "SAVINGS",
  currency: "DOP",
  accountNumberLast4: "4821",
  balance: "1000.00",
  earmarkedAmount: "0.00",
  freeBalance: "1000.00",
  color: null,
  isActive: true,
  createdAt: "2026-10-01T00:00:00.000Z",
  updatedAt: "2026-10-01T00:00:00.000Z",
}

const cashAccount: FinanceAccount = {
  ...account,
  id: "acc-cash",
  institutionId: null,
  institutionName: null,
  name: "Efectivo",
  type: "CASH",
}

const productCard: FinanceCard = {
  id: "card-1",
  institutionId: "inst-1",
  institutionName: "Banco",
  institutionLogoUrl: null,
  networkLogoUrl: null,
  accountId: null,
  accountName: null,
  name: "Visa Premia",
  type: "CREDIT",
  network: "VISA",
  lastFour: "4242",
  statementClosingDay: null,
  paymentDueDay: null,
  nextStatementDate: null,
  nextPaymentDueDate: null,
  color: null,
  isActive: true,
  balances: [],
}

describe("transactionProduct", () => {
  it("elige la tarjeta cargada y su ruta de detalle", () => {
    const product = transactionProduct({
      transaction: transaction({
        accountId: null,
        accountName: null,
        cardId: productCard.id,
        cardName: productCard.name,
      }),
      account: null,
      card: productCard,
      accounts: [account],
      cards: [productCard],
    })

    assert.deepEqual(product, {
      kind: "card",
      card: productCard,
      href: "/finance/institutions/inst-1/cards/card-1",
    })
  })

  it("elige la cuenta y su ruta dentro de la institución cuando no hay tarjeta", () => {
    const product = transactionProduct({
      transaction: transaction({ accountId: account.id }),
      account,
      card: null,
      accounts: [account, cashAccount],
      cards: [productCard],
    })

    assert.deepEqual(product, {
      kind: "account",
      account,
      href: "/finance/institutions/inst-1/accounts/acc-1",
    })
  })

  it("lleva una cuenta sin institución al detalle de efectivo", () => {
    const product = transactionProduct({
      transaction: transaction({
        accountId: cashAccount.id,
        accountName: cashAccount.name,
      }),
      account: cashAccount,
      card: null,
      accounts: [account, cashAccount],
      cards: [],
    })

    assert.deepEqual(product, {
      kind: "account",
      account: cashAccount,
      href: "/finance/cash/acc-cash",
    })
  })

  it("cae al nombre de la tarjeta cuando no está en el catálogo cargado", () => {
    const product = transactionProduct({
      transaction: transaction({
        accountId: null,
        accountName: null,
        cardId: "card-missing",
        cardName: "Visa Premia",
      }),
      account: null,
      card: null,
      accounts: [account],
      cards: [],
    })

    assert.deepEqual(product, {
      kind: "name",
      label: "Tarjeta",
      name: "Visa Premia",
    })
  })

  it("cae al nombre de la cuenta cuando no está en el catálogo cargado", () => {
    const product = transactionProduct({
      transaction: transaction({
        accountId: "acc-missing",
        accountName: "Ahorros",
      }),
      account: null,
      card: null,
      accounts: [],
      cards: [],
    })

    assert.deepEqual(product, {
      kind: "name",
      label: "Cuenta",
      name: "Ahorros",
    })
  })

  it("no muestra producto cuando el movimiento no tiene producto ni nombres", () => {
    const product = transactionProduct({
      transaction: transaction({ accountId: null, accountName: null }),
      account: null,
      card: null,
      accounts: [account],
      cards: [productCard],
    })

    assert.equal(product, null)
  })

  it("no muestra producto en una transferencia porque su origen y destino viven en Transferencia", () => {
    const product = transactionProduct({
      transaction: transaction({
        type: "TRANSFER",
        transferGroupId: "tg-1",
        cardId: null,
      }),
      account,
      card: null,
      accounts: [account],
      cards: [productCard],
    })

    assert.equal(product, null)
  })

  it("no muestra producto extra en un pago de tarjeta porque su cuenta y tarjeta viven en la sección", () => {
    const product = transactionProduct({
      transaction: transaction({
        type: "CARD_PAYMENT",
        transferGroupId: "tg-card",
        accountId: account.id,
        transferToCardId: productCard.id,
      }),
      account,
      card: null,
      accounts: [account],
      cards: [productCard],
    })

    assert.equal(product, null)
  })

  it("falla cuando el producto cargado no tiene ruta de detalle", () => {
    assert.throws(
      () =>
        transactionProduct({
          transaction: transaction({
            accountId: null,
            accountName: null,
            cardId: productCard.id,
            cardName: productCard.name,
          }),
          account: null,
          card: productCard,
          accounts: [account],
          cards: [],
        }),
      /catálogo cargado/
    )
  })
})
