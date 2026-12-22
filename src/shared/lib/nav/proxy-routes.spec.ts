import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  isProtectedAppPath,
  resolveRedirectUrl,
  resolveRouteRedirect,
} from "./proxy-routes.ts"

const LOGIN = "/login"
const ORIGIN = "https://app.personal-os.test"

function redirect(
  pathname: string,
  hasUser: boolean,
  search = ""
): string | null {
  return resolveRouteRedirect({ pathname, search, hasUser })
}

function requireRedirect(
  pathname: string,
  hasUser: boolean,
  search = ""
): string {
  const targetPath = redirect(pathname, hasUser, search)
  if (!targetPath) {
    throw new Error(`Expected a redirect for ${pathname}${search}`)
  }
  return targetPath
}

function loginHref(next: string): string {
  return `${LOGIN}?next=${encodeURIComponent(next)}`
}

describe("resolveRouteRedirect", () => {
  it("sends the root to login without a session", () => {
    assert.equal(redirect("/", false), "/login")
  })

  it("sends the root to home with a session", () => {
    assert.equal(redirect("/", true), "/home")
  })

  it("bounces the login screen to home when a session exists", () => {
    assert.equal(redirect("/login", true), "/home")
    assert.equal(redirect("/login", false), null)
  })

  it("sends protected routes to login without a session, con la vista pedida", () => {
    assert.equal(redirect("/home", false), loginHref("/home"))
    assert.equal(
      redirect("/finance/transactions", false),
      loginHref("/finance/transactions")
    )
    assert.equal(
      redirect("/settings/profile", false),
      loginHref("/settings/profile")
    )
    assert.equal(redirect("/agenda", false), loginHref("/agenda"))
    assert.equal(redirect("/intelligence", false), loginHref("/intelligence"))
    assert.equal(
      redirect("/intelligence/admin/roles", false),
      loginHref("/intelligence/admin/roles")
    )
  })

  it("guarda la query de la vista pedida en el login", () => {
    assert.equal(
      redirect("/finance/transactions", false, "?tab=pending"),
      loginHref("/finance/transactions?tab=pending")
    )
  })

  it("leaves protected routes and public routes untouched", () => {
    assert.equal(redirect("/home", true), null)
    assert.equal(redirect("/verify-email", false), null)
    assert.equal(redirect("/verify-email", true), null)
    assert.equal(redirect("/unknown", false), null)
  })
})

describe("resolveRedirectUrl", () => {
  function redirectUrl(requestPath: string, targetPath: string): URL {
    return resolveRedirectUrl({
      requestUrl: new URL(requestPath, ORIGIN),
      targetPath,
    })
  }

  it("codifica el next en la query sin meterlo en el pathname", () => {
    const targetPath = requireRedirect(
      "/finance/transactions",
      false,
      "?sheet=release-notes-sheet"
    )
    assert.equal(
      targetPath,
      "/login?next=%2Ffinance%2Ftransactions%3Fsheet%3Drelease-notes-sheet"
    )

    const url = redirectUrl(
      "/finance/transactions?sheet=release-notes-sheet",
      targetPath
    )

    assert.equal(url.pathname, LOGIN)
    assert.equal(
      url.search,
      "?next=%2Ffinance%2Ftransactions%3Fsheet%3Drelease-notes-sheet"
    )
    assert.equal(url.hash, "")
    assert.equal(url.pathname.includes("%3F"), false)
    assert.equal(url.search.includes("sheet="), false)
  })

  it("reemplaza la query original aunque tenga varios parámetros", () => {
    const targetPath = requireRedirect(
      "/finance/transactions",
      false,
      "?month=2026-12&tab=pending"
    )
    const url = redirectUrl(
      "/finance/transactions?month=2026-12&tab=pending",
      targetPath
    )

    assert.equal(url.pathname, LOGIN)
    assert.equal(
      url.search,
      "?next=%2Ffinance%2Ftransactions%3Fmonth%3D2026-12%26tab%3Dpending"
    )
  })

  it("manda la raíz sin sesión al login sin query", () => {
    const targetPath = requireRedirect("/", false)
    const url = redirectUrl("/", targetPath)

    assert.equal(url.pathname, LOGIN)
    assert.equal(url.search, "")
  })

  it("con sesión manda la raíz y el login a home sin query", () => {
    const homeFromRoot = redirectUrl("/", requireRedirect("/", true))
    const homeFromLogin = redirectUrl(
      "/login?next=%2Ffinance%2Ftransactions",
      requireRedirect("/login", true)
    )

    assert.equal(homeFromRoot.pathname, "/home")
    assert.equal(homeFromRoot.search, "")
    assert.equal(homeFromLogin.pathname, "/home")
    assert.equal(homeFromLogin.search, "")
  })
})

describe("isProtectedAppPath", () => {
  it("covers the app sections and their subpaths", () => {
    assert.equal(isProtectedAppPath("/home"), true)
    assert.equal(isProtectedAppPath("/settings"), true)
    assert.equal(isProtectedAppPath("/notifications"), true)
    assert.equal(isProtectedAppPath("/keep-awake"), true)
    assert.equal(isProtectedAppPath("/finance"), true)
    assert.equal(isProtectedAppPath("/finance/cash/abc"), true)
    assert.equal(isProtectedAppPath("/agenda"), true)
    assert.equal(isProtectedAppPath("/projects"), true)
    assert.equal(isProtectedAppPath("/health"), true)
    assert.equal(isProtectedAppPath("/intelligence"), true)
    assert.equal(isProtectedAppPath("/intelligence/admin/roles"), true)
    assert.equal(isProtectedAppPath("/settings/appearance/cards"), true)
    assert.equal(isProtectedAppPath("/settings/appearance/cards/cuenta"), true)
    assert.equal(isProtectedAppPath("/settings/appearance/components"), true)
    assert.equal(isProtectedAppPath("/dev"), false)
  })

  it("ignores the auth routes", () => {
    assert.equal(isProtectedAppPath("/login"), false)
    assert.equal(isProtectedAppPath("/verify-email"), false)
  })
})
