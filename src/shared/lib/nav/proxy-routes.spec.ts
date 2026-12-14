import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  isProtectedAppPath,
  resolveRouteRedirect,
  splitRedirectTarget,
} from "./proxy-routes.ts"

const LOGIN = "/login"

function redirect(
  pathname: string,
  hasUser: boolean,
  search = ""
): string | null {
  return resolveRouteRedirect({ pathname, search, hasUser })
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

describe("splitRedirectTarget", () => {
  it("separa la ruta de la búsqueda del login", () => {
    assert.deepEqual(
      splitRedirectTarget("/login?next=%2Fsettings%2Farchitecture"),
      {
        pathname: "/login",
        search: "?next=%2Fsettings%2Farchitecture",
      }
    )
  })

  it("deja la búsqueda vacía cuando el destino no la trae", () => {
    assert.deepEqual(splitRedirectTarget("/home"), {
      pathname: "/home",
      search: "",
    })
  })
})
