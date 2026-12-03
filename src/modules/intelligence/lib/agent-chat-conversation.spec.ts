import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  resolveActiveConversation,
  shouldHydrateConversation,
} from "./agent-chat-conversation.ts"
import type { AgentConversationDetail } from "@/src/modules/intelligence/types/agent-chat.types.ts"

function conversation(id: string): AgentConversationDetail {
  return {
    id,
    title: id,
    context: null,
    messages: [],
    createdAt: "2026-12-02T00:00:00.000Z",
    updatedAt: "2026-12-02T00:00:00.000Z",
  }
}

describe("resolveActiveConversation", () => {
  it("ignores the cached latest conversation while a new chat is active", () => {
    const latest = conversation("old")

    assert.equal(
      resolveActiveConversation({
        conversationId: null,
        newChat: true,
        detail: null,
        latest,
      }),
      null
    )
  })

  it("uses the latest conversation when there is no id and no new chat", () => {
    const latest = conversation("latest")

    assert.equal(
      resolveActiveConversation({
        conversationId: null,
        newChat: false,
        detail: null,
        latest,
      }),
      latest
    )
  })

  it("ignores latest when a conversation id is already open", () => {
    assert.equal(
      resolveActiveConversation({
        conversationId: "open",
        newChat: false,
        detail: null,
        latest: conversation("latest"),
      }),
      null
    )
  })
})

describe("shouldHydrateConversation", () => {
  it("hydrates only when another conversation finished loading", () => {
    assert.equal(
      shouldHydrateConversation({
        activeConversationId: "new",
        loadedConversationId: "old",
        pending: false,
        hasLocalTurn: false,
      }),
      true
    )
  })

  it("does not hydrate while the turn is still pending", () => {
    assert.equal(
      shouldHydrateConversation({
        activeConversationId: "new",
        loadedConversationId: "old",
        pending: true,
        hasLocalTurn: true,
      }),
      false
    )
  })

  it("does not overwrite the messages of a local turn", () => {
    assert.equal(
      shouldHydrateConversation({
        activeConversationId: "new",
        loadedConversationId: "old",
        pending: false,
        hasLocalTurn: true,
      }),
      false
    )
  })

  it("does not hydrate the same conversation twice", () => {
    assert.equal(
      shouldHydrateConversation({
        activeConversationId: "same",
        loadedConversationId: "same",
        pending: false,
        hasLocalTurn: false,
      }),
      false
    )
  })
})
