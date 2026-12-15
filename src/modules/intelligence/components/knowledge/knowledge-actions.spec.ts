import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildKnowledgeAdminActions } from "@/src/modules/intelligence/components/knowledge/knowledge-actions"
import type { KnowledgeItem } from "@/src/modules/intelligence/types/knowledge.types"

function item(
  state: KnowledgeItem["state"],
  overrides: Partial<KnowledgeItem> = {}
): KnowledgeItem {
  return {
    id: "knowledge-1",
    scope: "GLOBAL",
    userId: null,
    knowledgeType: "EMAIL_DOMAIN",
    knowledgeKey: "banco.example",
    state,
    payload: {},
    messagesSeen: 2,
    rejectedMessages: 0,
    distinctUsers: 1,
    humanVerifiedCount: 1,
    promotedBy: null,
    projectorVersion: "1",
    policyVersion: "1",
    normalizerVersion: "1",
    sanitizerVersion: "1",
    firstSeenAt: "2026-12-01T12:00:00.000Z",
    lastSeenAt: "2026-12-01T12:00:00.000Z",
    updatedAt: "2026-12-01T12:00:00.000Z",
    ...overrides,
  }
}

describe("buildKnowledgeAdminActions", () => {
  it("ofrece Promover al conocimiento pendiente de revisión", () => {
    const actions = buildKnowledgeAdminActions({
      item: item("REVIEW_REQUIRED"),
      onPromote: () => {},
      onRevert: () => {},
    })

    assert.deepEqual(
      actions.map((action) => action.label),
      ["Promover"]
    )
    assert.equal(actions[0]?.quickAction, true)
  })

  it("ofrece Revertir al conocimiento global estable", () => {
    const actions = buildKnowledgeAdminActions({
      item: item("STABLE"),
      onPromote: () => {},
      onRevert: () => {},
    })

    assert.deepEqual(
      actions.map((action) => action.label),
      ["Revertir"]
    )
    assert.equal(actions[0]?.destructive, true)
    assert.equal(actions[0]?.quickAction, true)
  })

  it("no ofrece acciones a un estado sin transición de administración", () => {
    const actions = buildKnowledgeAdminActions({
      item: item("BLOCKED"),
      onPromote: () => {},
      onRevert: () => {},
    })

    assert.deepEqual(actions, [])
  })

  it("no ofrece acciones al conocimiento personal", () => {
    const actions = buildKnowledgeAdminActions({
      item: item("STABLE", { scope: "USER" }),
      onPromote: () => {},
      onRevert: () => {},
    })

    assert.deepEqual(actions, [])
  })
})
