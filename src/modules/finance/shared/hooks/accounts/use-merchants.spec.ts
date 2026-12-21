import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildFinanceListPath } from "@/src/modules/finance/shared/lib/query/finance-query-options.ts"
import { merchantListParams } from "./use-merchants.ts"

describe("merchantListParams", () => {
  it("envía el kind del selector en el query del listado", () => {
    const params = merchantListParams({ kind: "ORIGIN", search: "Juan" })
    const path = buildFinanceListPath({
      endpoint: "/finance/merchants",
      params,
      cursor: undefined,
    })

    assert.equal(path, "/finance/merchants?limit=20&kind=ORIGIN&search=Juan")
  })

  it("mantiene el filtro de comercios para gastos", () => {
    const path = buildFinanceListPath({
      endpoint: "/finance/merchants",
      params: merchantListParams({ kind: "MERCHANT" }),
      cursor: undefined,
    })

    assert.equal(path, "/finance/merchants?limit=20&kind=MERCHANT")
  })
})
