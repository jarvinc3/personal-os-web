import type { AgentInvocationContext } from "@/src/modules/intelligence/types/agent-chat.types"

export type ViewSuggestionScope = {
  route: string
  view?: string
  sheet?: string
}

type SearchParamsLike = {
  get(name: string): string | null
}

/** La vista de sugerencias es ruta más tab o sheet, sin filtros ni entidad. */
export function buildViewSuggestionScope({
  pathname,
  searchParams,
  includeSheet = false,
}: {
  pathname: string
  searchParams: SearchParamsLike
  includeSheet?: boolean
}): ViewSuggestionScope {
  const sheet = searchParams.get("sheet")
  const activeSheet =
    includeSheet && sheet && sheet !== "agent-chat" ? sheet : null
  const tab = searchParams.get("tab")
  return {
    route: pathname || "/",
    ...resolveSheetOrView(activeSheet, tab),
  }
}

function resolveSheetOrView(
  sheet: string | null,
  tab: string | null
): Pick<ViewSuggestionScope, "sheet" | "view"> {
  if (sheet) {
    return { sheet }
  }
  if (tab) {
    return { view: tab }
  }
  return {}
}

export function viewSuggestionScopeFromContext(
  context: AgentInvocationContext
): ViewSuggestionScope {
  if (context.sheet) {
    return { route: context.route, sheet: context.sheet }
  }
  if (context.view) {
    return { route: context.route, view: context.view }
  }
  return { route: context.route }
}

export function viewSuggestionScopeKey(scope: ViewSuggestionScope): string {
  return JSON.stringify([scope.route, scope.view ?? null, scope.sheet ?? null])
}

export function viewSuggestionQueryString(scope: ViewSuggestionScope): string {
  const params = new URLSearchParams({ route: scope.route })
  if (scope.sheet) {
    params.set("sheet", scope.sheet)
  } else if (scope.view) {
    params.set("view", scope.view)
  }
  return params.toString()
}
