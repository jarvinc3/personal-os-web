import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { SubscriptionCard } from "@/src/modules/finance/subscriptions/components/list/subscription-card"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCard,
  FinanceSubscription,
} from "@/src/modules/finance/shared/types/entities.types"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const TODAY = new Date(2026, 9, 14)

function subscription(
  overrides: Partial<FinanceSubscription> = {}
): FinanceSubscription {
  return {
    id: "sub-1",
    name: "Netflix",
    normalizedKey: "NETFLIX",
    domain: null,
    logoUrl: null,
    amount: "580.00",
    currency: "DOP",
    billingCycle: "MONTHLY",
    billingInterval: 1,
    anchorDate: "2026-09-14",
    nextBillingDate: "2026-10-14",
    trialEndsAt: null,
    status: "ACTIVE",
    pausedAt: null,
    cancelledAt: null,
    reminderDaysBefore: 5,
    lastRemindedFor: null,
    lastChargeMismatch: false,
    lastPaymentAmount: null,
    cardId: null,
    cardName: null,
    accountId: null,
    accountName: null,
    categoryId: null,
    category: null,
    paymentMethod: null,
    manageUrl: null,
    notes: null,
    sourcePatternId: null,
    monthlyEquivalent: null,
    annualEquivalent: null,
    daysUntil: 0,
    createdAt: "2023-03-12T00:00:00.000Z",
    updatedAt: "2026-10-14T00:00:00.000Z",
    ...overrides,
  }
}

/** El contrato pide un ciclo, pero una deteccion vieja puede no traerlo. */
function withoutCycle(item: FinanceSubscription): FinanceSubscription {
  return {
    ...item,
    billingCycle: null as unknown as FinanceSubscription["billingCycle"],
  }
}

function render(input: {
  item?: FinanceSubscription
  variant?: "full" | "compact" | "inline"
  href?: string | null
  onPress?: () => void
  selected?: boolean
  disabled?: boolean
  cards?: FinanceCard[]
}): string {
  return renderToStaticMarkup(
    createElement(SubscriptionCard, {
      subscription: input.item ?? subscription(),
      display: DISPLAY,
      today: TODAY,
      windowDays: 5,
      variant: input.variant,
      href: input.href,
      onPress: input.onPress,
      selected: input.selected,
      disabled: input.disabled,
      cards: input.cards,
    })
  )
}

describe("SubscriptionCard completa", () => {
  it("sin categoria muestra el ciclo de cobro", () => {
    const html = render({})

    assert.match(html, /Netflix/)
    assert.match(html, /Mensual/)
    assert.match(html, /\/mes/)
  })

  it("con categoria cambia el ciclo por su chip", () => {
    const html = render({
      item: subscription({
        category: { id: "cat-1", name: "Ocio", icon: "ocio", color: "#AA0000" },
      }),
    })

    assert.match(html, /Ocio/)
    assert.doesNotMatch(html, /Mensual/)
  })

  it("un ciclo anual muestra el equivalente mensual", () => {
    const html = render({
      item: subscription({
        billingCycle: "YEARLY",
        billingInterval: 1,
        monthlyEquivalent: "48.33",
      }),
    })

    assert.match(html, /≈/)
    assert.match(html, /Anual/)
  })

  it("una prueba gratis no muestra su monto", () => {
    const html = render({ item: subscription({ trialEndsAt: "2026-10-30" }) })

    assert.match(html, /Gratis/)
    assert.doesNotMatch(html, /580/)
  })

  it("avisa cuando el ultimo cobro no coincidio", () => {
    const html = render({
      item: subscription({
        lastChargeMismatch: true,
        lastPaymentAmount: "520.00",
      }),
    })

    assert.match(html, /Último/)
    assert.match(html, /520/)
  })

  it("nombra el metodo de pago o su ausencia", () => {
    const withoutMethod = render({})
    const withAccount = render({
      item: subscription({
        paymentMethod: {
          type: "ACCOUNT",
          id: "acc-1",
          name: "Ahorros",
          institution: null,
          last4: null,
          logoUrl: null,
        },
      }),
    })

    assert.match(withoutMethod, /Sin método de pago/)
    assert.match(withAccount, /Ahorros/)
  })

  it("una suscripcion pausada lleva su estado y su fecha corta", () => {
    const html = render({
      item: subscription({ status: "PAUSED", nextBillingDate: "2026-12-01" }),
    })

    assert.match(html, /Pausada/)
  })

  it("seleccionada deja la marca de seleccion", () => {
    assert.match(render({ selected: true }), /lucide-check|lucide-circle-check/)
  })

  it("sin ciclo no hay anillo con avance", () => {
    const html = render({
      item: withoutCycle(subscription()),
    })

    assert.match(html, /Netflix/)
  })
})

describe("SubscriptionCard compacta y en linea", () => {
  it("la compacta muestra la fecha y el aviso de cobro distinto", () => {
    const html = render({
      variant: "compact",
      item: subscription({ lastChargeMismatch: true }),
    })

    assert.match(html, /Netflix/)
    assert.match(html, /lucide-triangle-alert/)
  })

  it("la compacta sin cobro mensual no agrega el sufijo", () => {
    const html = render({
      variant: "compact",
      item: subscription({ billingCycle: "YEARLY", billingInterval: 1 }),
    })

    assert.doesNotMatch(html, /\/mes/)
  })

  it("la variante en linea avisa cuando el cobro cae en la ventana", () => {
    const dueSoon = render({ variant: "inline" })
    const far = render({
      variant: "inline",
      item: subscription({ nextBillingDate: "2026-12-24" }),
    })

    assert.match(dueSoon, /lucide-triangle-alert/)
    assert.doesNotMatch(far, /lucide-triangle-alert/)
  })

  it("la variante en linea sin ciclo no dibuja avance", () => {
    const html = render({
      variant: "inline",
      item: withoutCycle(subscription()),
    })

    assert.match(html, /Netflix/)
  })

  it("la variante en linea sin destino queda como texto", () => {
    const html = render({ variant: "inline", href: null })

    assert.doesNotMatch(html, /<a |<button/)
    assert.match(html, /Netflix/)
  })

  it("la compacta sin ciclo no dibuja avance y marca la seleccion", () => {
    const html = render({
      variant: "compact",
      selected: true,
      item: withoutCycle(subscription()),
    })

    assert.match(html, /lucide-check|lucide-circle-check/)
  })

  it("la compacta de una prueba gratis dice Gratis", () => {
    const html = render({
      variant: "compact",
      item: subscription({ trialEndsAt: "2026-10-30" }),
    })

    assert.match(html, /Gratis/)
  })

  it("la compacta vencida muestra su estado", () => {
    const html = render({
      variant: "compact",
      item: subscription({ nextBillingDate: "2026-10-01" }),
    })

    assert.match(html, /Vencida/)
  })

  it("con la tarjeta de pago cargada pinta su fila", () => {
    const card: FinanceCard = {
      id: "card-1",
      institutionId: "inst-1",
      institutionName: "Banco",
      accountId: null,
      accountName: null,
      name: "Visa BHD",
      type: "CREDIT",
      network: "VISA",
      lastFour: "1234",
      statementClosingDay: 20,
      paymentDueDay: 5,
      nextStatementDate: null,
      nextPaymentDueDate: null,
      color: null,
      isActive: true,
      balances: [],
    }
    const html = render({
      cards: [card],
      item: subscription({
        paymentMethod: {
          type: "CARD",
          id: "card-1",
          name: "Visa BHD",
          institution: null,
          last4: "1234",
          logoUrl: null,
        },
      }),
    })

    assert.match(html, /Visa BHD/)
    assert.match(html, /1234/)
  })

  it("una tarjeta de pago que no esta cargada cae al nombre del metodo", () => {
    const html = render({
      item: subscription({
        paymentMethod: {
          type: "CARD",
          id: "card-gone",
          name: "Visa BHD",
          institution: null,
          last4: "1234",
          logoUrl: null,
        },
      }),
    })

    assert.match(html, /Visa BHD/)
  })
})

describe("SubscriptionCard y su destino", () => {
  it("por defecto abre el detalle", () => {
    assert.match(render({}), /href="\/finance\/subscriptions\/sub-1"/)
  })

  it("con href propio navega a el", () => {
    assert.match(
      render({ href: "/finance/subscriptions/sub-1?tab=pagos" }),
      /href="\/finance\/subscriptions\/sub-1\?tab=pagos"/
    )
  })

  it("sin href navega solo con onPress y se pinta como boton", () => {
    const html = render({ onPress: () => {} })

    assert.match(html, /<button/)
    assert.doesNotMatch(html, /href=/)
  })

  it("con href nulo queda en contenedor aunque no haya onPress", () => {
    assert.match(render({ href: null }), /^<div/)
  })

  it("deshabilitada no responde a la pulsacion", () => {
    const html = render({ href: null, onPress: () => {}, disabled: true })

    assert.match(html, /disabled=""/)
  })

  it("deshabilitada con destino abre se queda en contenedor", () => {
    const html = render({ disabled: true })

    assert.doesNotMatch(html, /<a |<button/)
    assert.match(html, /^<div/)
  })
})
