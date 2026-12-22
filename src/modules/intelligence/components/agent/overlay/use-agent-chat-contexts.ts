"use client"

import { useMemo } from "react"
import { usePathname, useSearchParams } from "next/navigation"

import {
  AGENT_CHAT_CONTEXT_PARAM,
  AGENT_CHAT_SUGGESTION_PARAM,
} from "@/src/modules/intelligence/constants/agent-chat"
import {
  buildAgentInvocationContext,
  decodeAgentContext,
} from "@/src/modules/intelligence/lib/agent/agent-chat-context"
import {
  buildViewSuggestionScope,
  viewSuggestionScopeKey,
} from "@/src/modules/intelligence/lib/suggestions/view-suggestions"
import { shouldShowViewSuggestions } from "@/src/modules/intelligence/lib/suggestions/view-suggestions-visibility"
import {
  useTabBarSelection,
  useTabBarVisible,
} from "@/src/shared/context/tab-bar-context"
import {
  SHEET_ID_QUERY_KEY,
  SHEET_PICKER_QUERY_KEY,
  SHEET_QUERY_KEY,
} from "@/src/shared/lib/interaction/sheet-navigation"

/**
 * Contexto de la ruta para el agente: el que viaja en la URL manda; si no hay,
 * se arma con la ruta y los parámetros limpios de hojas.
 */
export function useAgentChatContexts() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const tabBarVisible = useTabBarVisible()
  const selection = useTabBarSelection()
  const fallbackContext = useMemo(() => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete(SHEET_QUERY_KEY)
    params.delete(SHEET_ID_QUERY_KEY)
    params.delete(AGENT_CHAT_CONTEXT_PARAM)
    return buildAgentInvocationContext({ pathname, searchParams: params })
  }, [pathname, searchParams])
  const initialContext =
    decodeAgentContext(searchParams.get(AGENT_CHAT_CONTEXT_PARAM)) ??
    fallbackContext
  const currentContext = useMemo(
    () => buildAgentInvocationContext({ pathname, searchParams }),
    [pathname, searchParams]
  )
  const suggestionScope = useMemo(
    () => buildViewSuggestionScope({ pathname, searchParams }),
    [pathname, searchParams]
  )
  const showSuggestionsBar =
    selection === null &&
    shouldShowViewSuggestions(pathname) &&
    searchParams.get(SHEET_QUERY_KEY) === null &&
    searchParams.get(SHEET_PICKER_QUERY_KEY) === null

  return {
    initialContext,
    currentContext,
    suggestionScope,
    suggestionScopeKey: viewSuggestionScopeKey(suggestionScope),
    showSuggestionsBar,
    tabBarVisible,
    suggestionId: searchParams.get(AGENT_CHAT_SUGGESTION_PARAM),
  }
}
