"use client"

import { useCallback, type Dispatch, type SetStateAction } from "react"

import type { AgentChatTurnInput } from "@/src/modules/intelligence/hooks/agent/agent-chat-turn-send"
import { answerAgentChatQuestion } from "@/src/modules/intelligence/lib/agent/questions/agent-questions"
import type {
  AgentChatUiMessage,
  AgentInvocationContext,
} from "@/src/modules/intelligence/types/agent-chat.types"

type AgentChatSendOptions = {
  draft: string
  pending: boolean
  context: AgentInvocationContext | null
  streamTurn: (turn: AgentChatTurnInput) => Promise<void>
  clearSelection: () => void
  setDraft: Dispatch<SetStateAction<string>>
  setMessages: Dispatch<SetStateAction<AgentChatUiMessage[]>>
}

type AgentTurnStart = {
  text: string
  answerToQuestionId?: string
}

/** Enviar lo escrito y responder una pregunta del agente son el mismo turno. */
export function useAgentChatSend({
  draft,
  pending,
  context,
  streamTurn,
  clearSelection,
  setDraft,
  setMessages,
}: AgentChatSendOptions) {
  const startTurn = useCallback(
    ({ text, answerToQuestionId }: AgentTurnStart) => {
      const clientMessageId = crypto.randomUUID()
      const assistantId = `assistant-${clientMessageId}`
      setMessages((current) => [
        ...(answerToQuestionId
          ? answerAgentChatQuestion({
              messages: current,
              questionId: answerToQuestionId,
              answer: text,
            })
          : current),
        {
          id: `user-${clientMessageId}`,
          role: "user",
          content: text,
          status: "done",
        },
        {
          id: assistantId,
          role: "assistant",
          content: "",
          status: "streaming",
          clientMessageId,
        },
      ])
      void streamTurn({
        text,
        clientMessageId,
        assistantId,
        context,
        answerToQuestionId,
      })
    },
    [context, setMessages, streamTurn]
  )

  const handleSend = useCallback(() => {
    const text = draft.trim()
    if (!text || pending) {
      return
    }
    setDraft("")
    clearSelection()
    startTurn({ text })
  }, [clearSelection, draft, pending, setDraft, startTurn])

  const handleAnswerQuestion = useCallback(
    ({ questionId, answer }: { questionId: string; answer: string }) => {
      if (pending) {
        return
      }
      startTurn({ text: answer, answerToQuestionId: questionId })
    },
    [pending, startTurn]
  )

  return { handleSend, handleAnswerQuestion }
}
