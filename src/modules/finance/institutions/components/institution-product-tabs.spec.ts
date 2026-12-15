import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

type TabsModule =
  typeof import("@/src/modules/finance/institutions/components/institution-product-tabs")
type AccountOptionsModule = typeof import("@/src/modules/finance/accounts")
type CardOptionsModule = typeof import("@/src/modules/finance/cards")

let dom: Awaited<ReturnType<typeof installTestDom>>
let tabs: TabsModule
let accountOptionBuilder: AccountOptionsModule["buildAccountDetailOptions"]
let cardOptionBuilder: CardOptionsModule["buildCardDetailOptions"]

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: false,
  compactNumbers: false,
  locale: "es-DO",
}

const INSTITUTION: FinanceInstitution = {
  id: "institution-1",
  name: "Banco",
  type: "bank",
  color: "#111111",
  logoUrl: null,
  country: "DO",
  isActive: true,
}

const ACCOUNT: FinanceAccount = {
  id: "account-1",
  institutionId: "institution-1",
  institutionName: "Banco",
  name: "Cuenta principal",
  type: "CHECKING",
  currency: "DOP",
  accountNumberLast4: "1234",
  balance: "1000.00",
  earmarkedAmount: "0.00",
  freeBalance: "1000.00",
  color: null,
  isActive: true,
  createdAt: "",
  updatedAt: "",
}

const CREDIT_CARD: FinanceCard = {
  id: "card-1",
  institutionId: "institution-1",
  institutionName: "Banco",
  accountId: null,
  accountName: null,
  name: "Visa",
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

function accountOptionCallbacks() {
  return {
    onEdit: () => {},
    onAdjustBalance: () => {},
    onReconcile: () => {},
    onHistory: () => {},
    onArchive: () => {},
    onDelete: () => {},
  }
}

function cardOptionCallbacks() {
  return {
    onPay: () => {},
    onReconcile: () => {},
    onEdit: () => {},
    onAdjustBalance: () => {},
    onHistory: () => {},
    onArchive: () => {},
    onDelete: () => {},
  }
}

function accountOptions() {
  return accountOptionBuilder({
    busy: false,
    actions: accountOptionCallbacks(),
  })
}

function cardOptions() {
  return cardOptionBuilder({
    isCredit: true,
    busy: false,
    actions: cardOptionCallbacks(),
  })
}

function renderTabs(tab: "accounts" | "cards"): Promise<void> {
  return dom.render(
    createElement(
      TestNextRouter,
      { initialPath: "/finance/institutions/institution-1" },
      createElement(tabs.InstitutionProductTabs, {
        tab,
        onTabChange: () => {},
        institution: INSTITUTION,
        isCash: false,
        cashLoans: [],
        products: {
          accounts: [ACCOUNT],
          cards: [CREDIT_CARD],
          loans: [],
        },
        allAccounts: [ACCOUNT],
        display: DISPLAY,
        onCreate: { account: () => {}, card: () => {}, loan: () => {} },
        accountOptions,
        cardOptions,
      })
    )
  )
}

before(async () => {
  dom = await installTestDom()
  tabs =
    await import("@/src/modules/finance/institutions/components/institution-product-tabs")
  ;({ buildAccountDetailOptions: accountOptionBuilder } =
    await import("@/src/modules/finance/accounts"))
  ;({ buildCardDetailOptions: cardOptionBuilder } =
    await import("@/src/modules/finance/cards"))
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function menuItemLabels(): string[] {
  return Array.from(
    dom.container.ownerDocument.querySelectorAll<HTMLElement>(
      "[data-slot='context-menu-item']"
    )
  ).map((item) => (item.textContent ?? "").trim())
}

describe("InstitutionProductTabs", () => {
  it("la cuenta abre el menú con las acciones de su lista y se desliza con sus dos acciones rápidas", async () => {
    await renderTabs("accounts")

    const strip = dom.container.querySelector<HTMLElement>(
      "[data-swipe-actions]"
    )
    assert.ok(strip, "falta la tira de acciones rápidas de la cuenta")
    assert.deepEqual(
      Array.from(strip.querySelectorAll("button")).map((button) =>
        (button.textContent ?? "").trim()
      ),
      ["Ajustar saldo", "Archivar"]
    )

    const trigger = dom.container.querySelector<HTMLElement>(
      "[data-slot='context-menu-trigger']"
    )
    assert.ok(trigger, "falta el menú contextual de la cuenta")
    await act(async () => {
      trigger.dispatchEvent(
        new window.MouseEvent("contextmenu", {
          bubbles: true,
          cancelable: true,
          clientX: 12,
          clientY: 12,
        })
      )
    })
    await dom.waitForScreen(() => {
      assert.deepEqual(
        menuItemLabels(),
        accountOptions().map((option) => option.title)
      )
    })
  })

  it("la tarjeta de crédito se desliza con Pagar tarjeta y Archivar y su menú empieza por Pagar tarjeta", async () => {
    await renderTabs("cards")

    const strip = dom.container.querySelector<HTMLElement>(
      "[data-swipe-actions]"
    )
    assert.ok(strip, "falta la tira de acciones rápidas de la tarjeta")
    assert.deepEqual(
      Array.from(strip.querySelectorAll("button")).map((button) =>
        (button.textContent ?? "").trim()
      ),
      ["Pagar tarjeta", "Archivar"]
    )

    const trigger = dom.container.querySelector<HTMLElement>(
      "[data-slot='context-menu-trigger']"
    )
    assert.ok(trigger, "falta el menú contextual de la tarjeta")
    await act(async () => {
      trigger.dispatchEvent(
        new window.MouseEvent("contextmenu", {
          bubbles: true,
          cancelable: true,
          clientX: 12,
          clientY: 12,
        })
      )
    })
    await dom.waitForScreen(() => {
      const labels = menuItemLabels()
      assert.equal(labels[0], "Pagar tarjeta")
      assert.deepEqual(
        labels,
        cardOptions().map((option) => option.title)
      )
    })
  })
})
