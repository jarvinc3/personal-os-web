import assert from "node:assert/strict"
import type { ComponentProps } from "react"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ProposalCard } from "@/src/modules/finance/product-proposals/components/proposal-card"
import type {
  EmailProductProposal,
  EmailProductProposalEvidence,
  FinanceAccount,
} from "@/src/modules/finance/shared/types/entities.types"

const display = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const noop = () => {}

function proposalOf(
  overrides: Partial<EmailProductProposal> = {}
): EmailProductProposal {
  return {
    id: "proposal-1",
    productType: "ACCOUNT",
    status: "PENDING",
    approvedProductId: null,
    matchedProductId: null,
    matchedProductIds: [],
    createdAt: "2026-10-01T12:00:00.000Z",
    evidence: [],
    draft: {
      productType: "ACCOUNT",
      name: "Ahorros BHD",
      lastFour: "5678",
      currency: "DOP",
      accountType: "SAVINGS",
      cardType: null,
      network: null,
      accountId: null,
      accountNumberProvided: false,
      institution: {
        name: "Banco del correo",
        type: "bank",
        domain: "bhd.com.do",
        country: "DO",
        matchedInstitutionId: null,
        matchedInstitutionIds: [],
      },
    },
    ...overrides,
  }
}

function cardProposalOf(
  draft: Partial<EmailProductProposal["draft"]> = {},
  overrides: Partial<EmailProductProposal> = {}
): EmailProductProposal {
  return proposalOf({
    ...overrides,
    productType: "CARD",
    draft: {
      ...proposalOf().draft,
      productType: "CARD",
      accountType: null,
      cardType: "CREDIT",
      accountId: null,
      ...draft,
    },
  })
}

function evidenceOf(index: number): EmailProductProposalEvidence {
  return {
    messageId: `message-${index}`,
    fromDomain: "bhd.com.do",
    subject: `Correo ${index}`,
    receivedAt: `2026-10-0${index}T12:00:00.000Z`,
    match: {},
    createdAt: "2026-10-01T12:00:00.000Z",
  }
}

const account: FinanceAccount = {
  id: "account-1",
  institutionId: "institution-bhd",
  institutionName: "BHD",
  institutionLogoUrl: null,
  name: "Ahorros",
  type: "SAVINGS",
  currency: "DOP",
  accountNumberLast4: "5678",
  balance: "0",
  earmarkedAmount: "0",
  freeBalance: "0",
  color: null,
  isActive: true,
  createdAt: "",
  updatedAt: "",
}

function renderCard(props: ComponentProps<typeof ProposalCard>): string {
  return renderToStaticMarkup(createElement(ProposalCard, props))
}

function renderWithReview(proposal: EmailProductProposal): string {
  return renderCard({
    proposal,
    accounts: [account],
    display,
    locale: display.locale,
    discarding: false,
    reviewHref: "/finance/proposals/1",
    onDiscard: noop,
  })
}

describe("ProposalCard", () => {
  it("muestra la institución del correo junto al tipo", () => {
    const html = renderWithReview(proposalOf())

    assert.match(html, /Cuenta · Banco del correo/)
  })

  it("no inventa una institución cuando el correo no la trae", () => {
    const proposal = proposalOf({
      draft: {
        ...proposalOf().draft,
        institution: { ...proposalOf().draft.institution, name: "  " },
      },
    })

    const html = renderWithReview(proposal)

    assert.match(html, /Cuenta<\/p>/)
    assert.doesNotMatch(html, /Cuenta · /)
  })

  it("pide el tipo cuando la propuesta pendiente no lo tiene", () => {
    const proposal = proposalOf({
      draft: { ...proposalOf().draft, accountType: null },
    })

    const html = renderWithReview(proposal)

    assert.match(html, /Falta elegir el tipo/)
  })

  it("enlaza al paso a paso cuando la card recibe la ruta", () => {
    const html = renderWithReview(proposalOf())

    assert.match(html, /href="\/finance\/proposals\/1"/)
    assert.match(html, /Revisar y aprobar/)
  })

  it("deshabilita el descarte mientras se descarta", () => {
    const html = renderCard({
      proposal: proposalOf(),
      accounts: [account],
      display,
      locale: display.locale,
      discarding: true,
      onReview: noop,
      onDiscard: noop,
    })

    assert.match(html, /aria-label="Descartar propuesta"[^>]*disabled/)
  })

  it("numera el número de cuenta completo guardado", () => {
    const proposal = proposalOf({
      draft: { ...proposalOf().draft, accountNumberProvided: true },
    })

    const html = renderWithReview(proposal)

    assert.match(html, /Número completo guardado/)
  })

  it("avisa cuando la tarjeta apunta a una cuenta que no está cargada", () => {
    const html = renderWithReview(cardProposalOf({ accountId: "missing" }))

    assert.match(html, /Cuenta no disponible/)
  })

  it("dice cuando la tarjeta no tiene cuenta", () => {
    const html = renderWithReview(cardProposalOf({ accountId: null }))

    assert.match(html, /Sin cuenta asociada/)
  })

  it("muestra la cuenta asociada de la tarjeta", () => {
    const html = renderWithReview(cardProposalOf({ accountId: account.id }))

    assert.match(html, /Ahorros/)
    assert.match(html, /5678/)
  })

  it("muestra la cuenta asociada aunque el correo diga otros datos", () => {
    const linkedAccount: FinanceAccount = {
      ...account,
      name: "Cuenta de nómina",
      accountNumberLast4: "9999",
    }

    const html = renderCard({
      proposal: cardProposalOf({ accountId: linkedAccount.id }),
      accounts: [linkedAccount],
      display,
      locale: display.locale,
      discarding: false,
      reviewHref: "/finance/proposals/1",
      onDiscard: noop,
    })

    assert.match(html, /Cuenta de nómina/)
    assert.doesNotMatch(html, /Ahorros · /)
  })

  it("resume la evidencia que no cabe en la card", () => {
    const proposal = proposalOf({
      evidence: [1, 2, 3, 4, 5].map(evidenceOf),
    })

    const html = renderWithReview(proposal)

    assert.match(html, /5 correos/)
    assert.match(html, /\+2 correos más/)
  })
})
