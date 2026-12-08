import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { LandmarkIcon } from "lucide-react"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import {
  WealthLine,
  WealthLineGroup,
} from "@/src/modules/finance/wealth/components/wealth-line"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceBalanceDrift,
  FinanceBalanceSheetLine,
  FinanceReceivable,
} from "@/src/modules/finance/shared/types/entities.types"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "en-US",
}

function line(
  overrides: Partial<FinanceBalanceSheetLine> = {}
): FinanceBalanceSheetLine {
  return {
    id: "acc-1",
    kind: "ACCOUNT",
    name: "Cuenta sueldo",
    description: null,
    institutionId: null,
    currency: "DOP",
    balance: "1000.00",
    balanceBase: "1000.00",
    hasDrift: false,
    driftDifference: null,
    reconciliation: "RECONCILED",
    creditLimit: null,
    availableCredit: null,
    dueDate: null,
    doubtful: false,
    entity: null,
    ...overrides,
  }
}

function drift(
  overrides: Partial<FinanceBalanceDrift> = {}
): FinanceBalanceDrift {
  return {
    id: "drift-1",
    accountId: "acc-1",
    cardId: null,
    currency: "DOP",
    name: null,
    storedBalance: "1000.00",
    expectedBalance: "900.00",
    difference: "100.00",
    detectedAt: "2026-10-20T12:00:00.000Z",
    resolvedAt: null,
    ...overrides,
  }
}

function render(input: {
  item?: FinanceBalanceSheetLine
  drifts?: FinanceBalanceDrift[]
  isLast?: boolean
  onPress?: () => void
}): string {
  return renderToStaticMarkup(
    createElement(WealthLine, {
      line: input.item ?? line(),
      display: DISPLAY,
      drifts: input.drifts ?? [],
      isLast: input.isLast ?? true,
      onPress: input.onPress,
    })
  )
}

describe("WealthLine", () => {
  it("avisa cuando la moneda no tiene tasa de cambio", () => {
    assert.match(
      render({ item: line({ balanceBase: null }) }),
      /Sin tasa de cambio · Conciliado/
    )
  })

  it("una linea conciliada sin descuadre lo dice", () => {
    assert.match(
      render({ item: line({ reconciliation: "NOT_APPLICABLE" }) }),
      /Cuadra con sus movimientos/
    )
  })

  it("ordena el vencimiento de un cobro: vencido, con fecha o sin fecha", () => {
    assert.match(
      render({
        item: line({ kind: "RECEIVABLE", doubtful: true, balance: "50.00" }),
      }),
      /Vencido hace más de 90 días/
    )
    assert.match(
      render({
        item: line({
          kind: "RECEIVABLE",
          dueDate: "2026-11-30T12:00:00.000Z",
          balance: "50.00",
        }),
      }),
      /Vence /
    )
    assert.match(
      render({ item: line({ kind: "RECEIVABLE", balance: "50.00" }) }),
      /Sin fecha de vencimiento/
    )
  })

  it("una deuda pendiente lo dice sin conciliacion", () => {
    assert.match(render({ item: line({ kind: "LOAN" }) }), /Deuda pendiente/)
  })

  it("el descuadre de la cuenta muestra la diferencia con la moneda", () => {
    const html = render({ drifts: [drift()] })

    assert.match(html, /Diferencia DOP \$100\.00/)
  })

  it("un descuadre sin diferencia legible queda como aviso", () => {
    const html = render({
      item: line({ hasDrift: true, driftDifference: "" }),
    })

    assert.match(html, /Descuadre/)
    assert.doesNotMatch(html, /Diferencia/)
  })

  it("la tarjeta busca su descuadre por moneda", () => {
    const cardLine = line({
      id: "card-1",
      kind: "CREDIT_CARD",
      currency: "USD",
      balanceBase: "0",
    })
    const html = render({
      item: cardLine,
      drifts: [
        drift({
          accountId: null,
          cardId: "card-1",
          currency: "usd",
          difference: "5.00",
        }),
      ],
    })

    assert.match(html, /Diferencia USD \$5\.00/)
  })

  it("marca el descuadre y el pendiente de conciliar por separado", () => {
    const driftOnly = render({
      item: line({ hasDrift: true, reconciliation: "RECONCILED" }),
    })
    const pendingOnly = render({
      item: line({ reconciliation: "PENDING" }),
    })

    assert.match(driftOnly, /Descuadre/)
    assert.doesNotMatch(driftOnly, /Sin conciliar/)
    assert.match(pendingOnly, /Sin conciliar/)
    assert.doesNotMatch(pendingOnly, /Descuadre/)
  })

  it("con el producto cargado pinta su card compacta", () => {
    const receivable: FinanceReceivable = {
      id: "rec-1",
      debtorName: "Ana",
      description: null,
      amount: "500.00",
      paidAmount: "100.00",
      creditBalance: "0",
      writtenOffAmount: "0",
      writtenOffAt: null,
      currency: "DOP",
      dueDate: null,
      status: "PENDING",
    }
    const html = render({
      item: line({
        id: "rec-1",
        kind: "RECEIVABLE",
        name: "Ana",
        description: "Préstamo",
        balance: "400.00",
        entity: receivable,
      }),
      onPress: () => {},
    })

    assert.match(html, /Ana/)
    assert.match(html, /Sin fecha de vencimiento/)
  })

  it("un cobro sin producto cargado arma la fila con su descripcion", () => {
    const html = render({
      item: line({ description: "Ahorro principal" }),
      isLast: false,
    })

    assert.match(html, /Ahorro principal · Cuadra con sus movimientos/)
  })

  it("una linea sin pantalla de destino separa con su borde", () => {
    const html = render({
      item: line({
        kind: "CREDIT_CARD",
        institutionId: null,
        balanceBase: "0",
      }),
      isLast: false,
    })

    assert.match(html, /border-b border-border\/60/)
  })

  it("una cuenta en efectivo usa la fila de cuenta", () => {
    assert.match(
      render({ item: line({ kind: "CASH" }) }),
      /Sin tasa de cambio|Cuadra/
    )
  })

  it("una tarjeta sin descuadre cargado se queda sin diferencia", () => {
    const html = render({
      item: line({ kind: "CREDIT_CARD", id: "card-9", balanceBase: "0" }),
      drifts: [drift({ cardId: "card-1" })],
    })

    assert.doesNotMatch(html, /Diferencia/)
  })

  it("con el producto cargado y enlace pinta la card del producto", () => {
    const account = {
      id: "acc-1",
      institutionId: null,
      institutionName: null,
      name: "Cuenta sueldo",
      type: "BANK",
      currency: "DOP",
      accountNumberLast4: null,
      balance: "1000.00",
      earmarkedAmount: "0",
      freeBalance: "1000.00",
      color: null,
      isActive: true,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    } as FinanceBalanceSheetLine["entity"]
    const html = render({
      item: line({ entity: account }),
    })

    assert.match(html, /Cuenta sueldo/)
  })
})

describe("WealthLineGroup", () => {
  it("un grupo sin lineas no deja el titulo suelto", () => {
    const html = renderToStaticMarkup(
      createElement(WealthLineGroup, {
        title: "Cuentas",
        icon: LandmarkIcon,
        lines: [],
        display: DISPLAY,
        drifts: [],
      })
    )

    assert.equal(html, "")
  })
})
