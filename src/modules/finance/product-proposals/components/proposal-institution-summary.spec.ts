import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ProposalInstitutionSummary } from "./proposal-institution-summary.tsx"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"

const institution: FinanceInstitution = {
  id: "institution-bhd",
  name: "BHD",
  type: "bank",
  color: null,
  logoUrl: null,
  country: "DO",
  isActive: true,
}

describe("ProposalInstitutionSummary", () => {
  it("nombra la institución elegida y deja cambiarla", () => {
    const html = renderToStaticMarkup(
      createElement(ProposalInstitutionSummary, {
        institution,
        onOpenPicker: () => {},
      })
    )

    assert.match(html, /BHD/)
    assert.match(html, /Cambiar institución/)
  })
})
