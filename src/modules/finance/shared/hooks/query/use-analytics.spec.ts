import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { ApiError } from "@/src/config/api-client.utils"
import { shouldRetryAnalyticsQuery } from "@/src/modules/finance/shared/hooks/query/use-analytics"

describe("shouldRetryAnalyticsQuery", () => {
  it("does not retry a 503 from the analytics summary", () => {
    const error = new ApiError(503, "Service Unavailable")
    assert.equal(shouldRetryAnalyticsQuery(0, error), false)
  })

  it("does not retry other 5xx or 4xx responses", () => {
    assert.equal(
      shouldRetryAnalyticsQuery(0, new ApiError(429, "Too Many Requests")),
      false
    )
    assert.equal(
      shouldRetryAnalyticsQuery(0, new ApiError(500, "Internal Server Error")),
      false
    )
    assert.equal(
      shouldRetryAnalyticsQuery(0, new ApiError(400, "Bad Request")),
      false
    )
  })

  it("retries a transient network error a limited number of times", () => {
    const error = new TypeError("Failed to fetch")
    assert.equal(shouldRetryAnalyticsQuery(0, error), true)
    assert.equal(shouldRetryAnalyticsQuery(1, error), true)
    assert.equal(shouldRetryAnalyticsQuery(2, error), false)
  })
})
