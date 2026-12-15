import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildProposalActions } from "@/src/modules/finance/product-proposals/components/proposal-actions"
import type { EmailProductProposal } from "@/src/modules/finance/shared/types/entities.types"

function proposal(
  status: EmailProductProposal["status"]
): EmailProductProposal {
  return {
    id: "proposal-1",
    productType: "ACCOUNT",
    status,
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
  }
}

describe("buildProposalActions", () => {
  it("ofrece Revisar y Descartar para una propuesta pendiente", () => {
    const actions = buildProposalActions({
      proposal: proposal("PENDING"),
      discarding: false,
      onReview: () => {},
      onDiscard: () => {},
    })

    assert.deepEqual(
      actions.map((action) => action.label),
      ["Revisar", "Descartar"]
    )
    assert.equal(actions[1]?.destructive, true)
    assert.equal(actions.filter((action) => action.quickAction).length, 2)
  })

  it("deshabilita ambas acciones mientras se descarta", () => {
    const actions = buildProposalActions({
      proposal: proposal("PENDING"),
      discarding: true,
      onReview: () => {},
      onDiscard: () => {},
    })

    assert.equal(
      actions.every((action) => action.disabled),
      true
    )
  })

  it("no ofrece acciones a una propuesta que ya no está pendiente", () => {
    const actions = buildProposalActions({
      proposal: proposal("APPROVED"),
      discarding: false,
      onReview: () => {},
      onDiscard: () => {},
    })

    assert.deepEqual(actions, [])
  })
})
