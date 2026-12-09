import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  LANDING_LEGAL_PATHS,
  LANDING_URL,
  RETIRED_PUBLIC_PATHS,
  landingUrl,
  resolveLandingUrl,
} from "./landing.mjs"

describe("resolveLandingUrl", () => {
  it("uses the published landing when there is no configured origin", () => {
    assert.equal(
      resolveLandingUrl(undefined),
      "https://personal-os-landing-six.vercel.app"
    )
    assert.equal(resolveLandingUrl(""), resolveLandingUrl(undefined))
    assert.equal(resolveLandingUrl("   "), resolveLandingUrl(undefined))
  })

  it("drops a trailing slash", () => {
    assert.equal(
      resolveLandingUrl("https://landing.example.com/"),
      "https://landing.example.com"
    )
  })

  it("rejects an origin with a path", () => {
    assert.throws(() => resolveLandingUrl("https://landing.example.com/site"))
  })

  it("rejects a value that is not an absolute URL", () => {
    assert.throws(() => resolveLandingUrl("landing.example.com"))
  })
})

describe("landingUrl", () => {
  it("resolves the landing root by default", () => {
    assert.equal(landingUrl(), `${LANDING_URL}/`)
  })

  it("resolves a path against the landing origin", () => {
    assert.equal(landingUrl("/contact"), `${LANDING_URL}/contact`)
  })
})

describe("LANDING_LEGAL_PATHS", () => {
  it("points each legal document at a page of the landing", () => {
    for (const path of Object.values(LANDING_LEGAL_PATHS)) {
      assert.ok(path.startsWith("/"), `${path} no es una ruta absoluta`)
      assert.ok(landingUrl(path).startsWith(`${LANDING_URL}/`))
    }
  })

  it("keeps the two documents apart", () => {
    assert.notEqual(LANDING_LEGAL_PATHS.terms, LANDING_LEGAL_PATHS.privacy)
  })
})

describe("RETIRED_PUBLIC_PATHS", () => {
  it("maps every retired path to the landing, without duplicates", () => {
    const sources = RETIRED_PUBLIC_PATHS.map(({ source }) => source)

    assert.equal(new Set(sources).size, sources.length)
    for (const { source, destination } of RETIRED_PUBLIC_PATHS) {
      assert.ok(source.startsWith("/"), `${source} no es una ruta absoluta`)
      assert.ok(
        landingUrl(destination).startsWith(`${LANDING_URL}/`),
        `${source} no apunta a la landing`
      )
    }
  })

  it("keeps the six retired public paths, with the old marketing one at the root", () => {
    assert.deepEqual(
      RETIRED_PUBLIC_PATHS.map(({ source }) => source),
      ["/landing", "/privacy", "/terms", "/faq", "/contact", "/delete-account"]
    )

    const marketingPath = RETIRED_PUBLIC_PATHS.find(
      ({ source }) => source === "/landing"
    )

    assert.equal(marketingPath?.destination, "/")
  })
})
