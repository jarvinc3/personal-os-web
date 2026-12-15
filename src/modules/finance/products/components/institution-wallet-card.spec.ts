import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import {
  INSTITUTION_CARD_HEIGHT_CLASS,
  InstitutionWalletCard,
} from "@/src/modules/finance/products/components/institution-wallet-card"
import {
  buildInstitutionCard,
  type InstitutionCardModel,
} from "@/src/modules/finance/products/lib/institution-card"
import { buildInstitutionStackItems } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"

const institution: FinanceInstitution = {
  id: "inst-1",
  name: "Banco",
  color: "#1B4332",
  logoUrl: null,
  country: "DO",
  isActive: true,
}

const display = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "en-US",
}

function renderCard(card: InstitutionCardModel): string {
  return renderToStaticMarkup(createElement(InstitutionWalletCard, { card }))
}

function multiCurrencyCard(): InstitutionCardModel {
  const [item] = buildInstitutionStackItems({
    institutions: [institution],
    accounts: [],
    cards: [],
    loans: [],
    positions: [
      {
        institutionId: "inst-1",
        status: "COMPLETE",
        netWorth: "3400",
        totalAssets: "3500",
        totalLiabilities: "100",
        byCurrency: [
          {
            currency: "DOP",
            assets: "3000",
            available: "3000",
            receivables: "0",
            liabilities: "100",
            netWorth: "2900",
          },
          {
            currency: "USD",
            assets: "10",
            available: "10",
            receivables: "0",
            liabilities: "0",
            netWorth: "10",
          },
        ],
        issues: [],
      },
    ],
  })

  assert.ok(item, "la institución tiene que armar su tarjeta")

  return buildInstitutionCard(item, display)
}

/** Cada línea de «Patrimonio por moneda», tal como queda pintada. */
function balanceLines(
  html: string
): Array<{ className: string; text: string }> {
  const block = /Patrimonio por moneda:<\/span>(.*?)<\/div>/s.exec(html)

  assert.ok(block, "la tarjeta muestra el patrimonio por moneda")

  return [
    ...block[1].matchAll(
      /<span class="([^"]*)">(?:<span[^>]*>)?([^<]*)(?:<\/span>)?<\/span>/g
    ),
  ].map((line) => ({ className: line[1] ?? "", text: line[2] ?? "" }))
}

describe("InstitutionWalletCard", () => {
  it("pone cada cifra junto a su moneda sin repetirla ni mandarla al extremo", () => {
    const card = multiCurrencyCard()
    const lines = balanceLines(renderCard(card))

    assert.deepEqual(
      lines.map((line) => line.text),
      card.balanceLines.map((line) => line.amount),
      "cada línea es la cifra completa con su moneda"
    )

    for (const line of lines) {
      assert.match(line.text, /^[A-Z]{3} /, "la cifra empieza por su moneda")
      assert.doesNotMatch(
        line.className,
        /\bjustify-between\b|\bflex-1\b|\btext-right\b/,
        "la moneda y la cifra no se separan a los extremos"
      )
    }
  })

  it("conserva el alto de la tarjeta completa que copia el carrusel", () => {
    const html = renderCard(multiCurrencyCard())
    const root = /<button type="button"[^>]*class="([^"]*)"/.exec(html)

    assert.ok(root, "la tarjeta completa se pinta como botón")
    assert.ok(
      root[1].split(" ").includes(INSTITUTION_CARD_HEIGHT_CLASS),
      "la tarjeta mantiene su alto"
    )
  })
})
