import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  mergeOptimisticSheetParam,
  readPickerKey,
  resolvePickerNavigation,
  resolveSheetNavigation,
  resolveSheetTargetId,
} from "./sheet-navigation.ts"

const path = "/finance/products"

function params(query = "") {
  return new URLSearchParams(query)
}

describe("resolveSheetTargetId", () => {
  it("keeps a string or null id and drops drawer event details", () => {
    assert.equal(resolveSheetTargetId("2026-12-15"), "2026-12-15")
    assert.equal(resolveSheetTargetId(null), null)
    assert.equal(resolveSheetTargetId(undefined), undefined)
    assert.equal(resolveSheetTargetId({ reason: "outside-press" }), undefined)
  })
})

describe("resolveSheetNavigation", () => {
  it("opens the first sheet with push", () => {
    const result = resolveSheetNavigation({
      pathname: path,
      searchParams: params(),
      key: "institution-sheet",
      open: true,
      wasPushed: false,
    })
    assert.deepEqual(result, {
      action: "push",
      url: "/finance/products?sheet=institution-sheet",
    })
  })

  it("opens a sheet with sheetId", () => {
    const result = resolveSheetNavigation({
      pathname: path,
      searchParams: params(),
      key: "account-sheet",
      open: true,
      id: "acc-1",
      wasPushed: false,
    })
    assert.deepEqual(result, {
      action: "push",
      url: "/finance/products?sheet=account-sheet&sheetId=acc-1",
    })
  })

  it("replaces when switching sheets and drops the previous id", () => {
    const result = resolveSheetNavigation({
      pathname: path,
      searchParams: params("sheet=institution-options-sheet"),
      key: "account-sheet",
      open: true,
      id: "acc-1",
      wasPushed: true,
    })
    assert.deepEqual(result, {
      action: "replace",
      url: "/finance/products?sheet=account-sheet&sheetId=acc-1",
    })
  })

  it("drops the view params the sheet does not carry when it opens", () => {
    const openedSheet = resolveSheetNavigation({
      pathname: "/finance/transactions/981aa69a",
      searchParams: params("tab=installment&month=2026-11"),
      key: "transaction-options-sheet",
      open: true,
      id: "981aa69a",
      clearOnOpen: ["tab"],
      wasPushed: false,
    })
    assert.deepEqual(openedSheet, {
      action: "push",
      url: "/finance/transactions/981aa69a?month=2026-11&sheet=transaction-options-sheet&sheetId=981aa69a",
    })
  })

  it("keeps the sheet extras after dropping the view params", () => {
    const openedWithContext = resolveSheetNavigation({
      pathname: path,
      searchParams: params("tab=installment"),
      key: "agent-chat",
      open: true,
      extraParams: { agentContext: "ctx" },
      clearOnOpen: ["tab"],
      wasPushed: false,
    })
    assert.deepEqual(openedWithContext, {
      action: "push",
      url: "/finance/products?sheet=agent-chat&agentContext=ctx",
    })
  })

  it("replaces sheetId on the same sheet", () => {
    const result = resolveSheetNavigation({
      pathname: path,
      searchParams: params("sheet=account-sheet&sheetId=acc-1"),
      key: "account-sheet",
      open: true,
      id: "acc-2",
      wasPushed: true,
    })
    assert.deepEqual(result, {
      action: "replace",
      url: "/finance/products?sheet=account-sheet&sheetId=acc-2",
    })
  })

  it("is a noop when the same sheet is already open without a new id", () => {
    const result = resolveSheetNavigation({
      pathname: path,
      searchParams: params("sheet=account-sheet&sheetId=acc-1"),
      key: "account-sheet",
      open: true,
      wasPushed: true,
    })
    assert.deepEqual(result, { action: "noop" })
  })

  it("clears sheetId when forcing create on the same sheet", () => {
    const result = resolveSheetNavigation({
      pathname: path,
      searchParams: params("sheet=transaction-sheet&sheetId=tx-1"),
      key: "transaction-sheet",
      open: true,
      id: null,
      wasPushed: true,
    })
    assert.deepEqual(result, {
      action: "replace",
      url: "/finance/products?sheet=transaction-sheet",
    })
  })

  it("closes a pushed sheet with back", () => {
    const result = resolveSheetNavigation({
      pathname: path,
      searchParams: params("sheet=institution-sheet"),
      key: "institution-sheet",
      open: false,
      wasPushed: true,
    })
    assert.deepEqual(result, { action: "back" })
  })

  it("closes a pushed sheet with replace when the sheet must keep the entry", () => {
    const navigation = resolveSheetNavigation({
      pathname: path,
      searchParams: params("sheet=account-sheet&sheetId=acc-1"),
      key: "account-sheet",
      open: false,
      wasPushed: true,
      closeMode: "replace",
    })
    assert.deepEqual(navigation, {
      action: "replace",
      url: "/finance/products",
    })
  })

  it("keeps unrelated query params when the pushed sheet closes with replace", () => {
    const navigation = resolveSheetNavigation({
      pathname: "/intelligence",
      searchParams: params(
        "intelligence-view=review&sheet=intelligence-message&sheetId=m-1"
      ),
      key: "intelligence-message",
      open: false,
      wasPushed: true,
      closeMode: "replace",
    })
    assert.deepEqual(navigation, {
      action: "replace",
      url: "/intelligence?intelligence-view=review",
    })
  })

  it("closes a deep-linked sheet with replace and keeps other params", () => {
    const result = resolveSheetNavigation({
      pathname: "/finance/sync",
      searchParams: params("success=true&sheet=oauth-gmail-result"),
      key: "oauth-gmail-result",
      open: false,
      wasPushed: false,
    })
    assert.deepEqual(result, {
      action: "replace",
      url: "/finance/sync?success=true",
    })
  })

  it("drops the picker when another sheet opens", () => {
    const result = resolveSheetNavigation({
      pathname: path,
      searchParams: params("sheet=account-sheet&picker=currency"),
      key: "category-sheet",
      open: true,
      wasPushed: true,
    })
    assert.deepEqual(result, {
      action: "replace",
      url: "/finance/products?sheet=category-sheet",
    })
  })

  it("removes the picker when closing a deep link", () => {
    const result = resolveSheetNavigation({
      pathname: path,
      searchParams: params("sheet=account-sheet&picker=currency"),
      key: "account-sheet",
      open: false,
      wasPushed: false,
    })
    assert.deepEqual(result, {
      action: "replace",
      url: "/finance/products",
    })
  })

  it("removes sheetId when closing a deep link", () => {
    const result = resolveSheetNavigation({
      pathname: "/finance/transactions",
      searchParams: params("sheet=transaction-sheet&sheetId=tx-1"),
      key: "transaction-sheet",
      open: false,
      wasPushed: false,
    })
    assert.deepEqual(result, {
      action: "replace",
      url: "/finance/transactions",
    })
  })

  it("is a noop when closing a sheet that is not the active one", () => {
    const result = resolveSheetNavigation({
      pathname: path,
      searchParams: params("sheet=card-sheet&sheetId=c-1"),
      key: "account-sheet",
      open: false,
      wasPushed: true,
    })
    assert.deepEqual(result, { action: "noop" })
  })

  it("preserves unrelated query params when opening", () => {
    const result = resolveSheetNavigation({
      pathname: "/finance/sync",
      searchParams: params("success=true"),
      key: "email-source-sheet",
      open: true,
      id: "src-1",
      wasPushed: false,
    })
    assert.deepEqual(result, {
      action: "push",
      url: "/finance/sync?success=true&sheet=email-source-sheet&sheetId=src-1",
    })
  })
})

describe("resolvePickerNavigation", () => {
  it("opens the picker on top of the sheet and keeps it", () => {
    const result = resolvePickerNavigation({
      pathname: path,
      searchParams: params("sheet=account-sheet&sheetId=acc-1"),
      key: "currency",
      open: true,
      wasPushed: false,
    })
    assert.deepEqual(result, {
      action: "push",
      url: "/finance/products?sheet=account-sheet&sheetId=acc-1&picker=currency",
    })
  })

  it("closes only the picker", () => {
    const result = resolvePickerNavigation({
      pathname: path,
      searchParams: params("sheet=account-sheet&picker=currency"),
      key: "currency",
      open: false,
      wasPushed: false,
    })
    assert.deepEqual(result, {
      action: "replace",
      url: "/finance/products?sheet=account-sheet",
    })
  })

  it("closes a pushed picker with back", () => {
    const result = resolvePickerNavigation({
      pathname: path,
      searchParams: params("sheet=account-sheet&picker=currency"),
      key: "currency",
      open: false,
      wasPushed: true,
    })
    assert.deepEqual(result, { action: "back" })
  })

  it("replaces one picker with another", () => {
    const result = resolvePickerNavigation({
      pathname: path,
      searchParams: params("sheet=account-sheet&picker=color"),
      key: "currency",
      open: true,
      wasPushed: true,
    })
    assert.deepEqual(result, {
      action: "replace",
      url: "/finance/products?sheet=account-sheet&picker=currency",
    })
  })

  it("is a noop when the picker is already open or another one is", () => {
    assert.deepEqual(
      resolvePickerNavigation({
        pathname: path,
        searchParams: params("sheet=account-sheet&picker=currency"),
        key: "currency",
        open: true,
        wasPushed: true,
      }),
      { action: "noop" }
    )
    assert.deepEqual(
      resolvePickerNavigation({
        pathname: path,
        searchParams: params("sheet=account-sheet&picker=color"),
        key: "currency",
        open: false,
        wasPushed: true,
      }),
      { action: "noop" }
    )
  })
})

describe("readPickerKey", () => {
  it("reads the picker and stays null without one", () => {
    assert.equal(
      readPickerKey(params("sheet=account-sheet&picker=currency")),
      "currency"
    )
    assert.equal(readPickerKey(params("sheet=account-sheet")), null)
  })
})

describe("mergeOptimisticSheetParam", () => {
  const key = "card-sheet"
  const closed = { sheetKey: null, sheetId: null }
  const openCard = { sheetKey: key, sheetId: "c-1" }

  it("uses the URL when there is no optimistic state", () => {
    const result = mergeOptimisticSheetParam(key, openCard, null)
    assert.deepEqual(result, {
      open: true,
      sheetId: "c-1",
      dropOptimistic: false,
    })
  })

  it("keeps the optimistic open view until the URL catches up", () => {
    const result = mergeOptimisticSheetParam(key, closed, {
      open: true,
      sheetId: "c-1",
      from: closed,
    })
    assert.deepEqual(result, {
      open: true,
      sheetId: "c-1",
      dropOptimistic: false,
    })
  })

  it("drops optimistic state once the URL matches the target", () => {
    const result = mergeOptimisticSheetParam(key, openCard, {
      open: true,
      sheetId: "c-1",
      from: closed,
    })
    assert.deepEqual(result, {
      open: true,
      sheetId: "c-1",
      dropOptimistic: true,
    })
  })

  it("closes immediately while the URL still shows the previous sheet", () => {
    const result = mergeOptimisticSheetParam(key, openCard, {
      open: false,
      sheetId: "c-1",
      from: openCard,
    })
    assert.deepEqual(result, {
      open: false,
      sheetId: "c-1",
      dropOptimistic: false,
    })
  })

  it("yields to the URL after back or another sheet", () => {
    const result = mergeOptimisticSheetParam(key, closed, {
      open: true,
      sheetId: "c-1",
      from: openCard,
    })
    assert.deepEqual(result, {
      open: false,
      sheetId: null,
      dropOptimistic: true,
    })
  })
  it("opens with extra params owned by the sheet", () => {
    const result = resolveSheetNavigation({
      pathname: "/finance/transactions",
      searchParams: params("month=2026-11"),
      key: "agent-chat",
      open: true,
      extraParams: { agentContext: "ctx", suggestion: null },
      wasPushed: false,
    })
    assert.deepEqual(result, {
      action: "push",
      url: "/finance/transactions?month=2026-11&sheet=agent-chat&agentContext=ctx",
    })
  })

  it("pushes the overlay over an open sheet so Back returns to it", () => {
    const result = resolveSheetNavigation({
      pathname: "/finance/transactions",
      searchParams: params("sheet=transaction-options-sheet&sheetId=tx-1"),
      key: "agent-chat",
      open: true,
      extraParams: { agentContext: "ctx" },
      pushOver: true,
      wasPushed: true,
    })
    assert.deepEqual(result, {
      action: "push",
      url: "/finance/transactions?sheet=agent-chat&agentContext=ctx",
    })
  })

  it("updates extra params on the open sheet without a new id", () => {
    const result = resolveSheetNavigation({
      pathname: "/finance/transactions",
      searchParams: params("sheet=agent-chat&agentContext=old"),
      key: "agent-chat",
      open: true,
      extraParams: { agentContext: "new" },
      wasPushed: true,
    })
    assert.deepEqual(result, {
      action: "replace",
      url: "/finance/transactions?sheet=agent-chat&agentContext=new",
    })
  })

  it("clears owned params when a deep-linked sheet closes", () => {
    const result = resolveSheetNavigation({
      pathname: "/finance/transactions",
      searchParams: params(
        "sheet=agent-chat&agentContext=ctx&suggestion=s-1&month=2026-11"
      ),
      key: "agent-chat",
      open: false,
      clearParams: ["agentContext", "suggestion"],
      wasPushed: false,
    })
    assert.deepEqual(result, {
      action: "replace",
      url: "/finance/transactions?month=2026-11",
    })
  })
})
