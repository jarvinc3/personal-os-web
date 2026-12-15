import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useEffect, useMemo, useState } from "react"

import {
  mergeOptimisticSheetParam,
  readSheetSearch,
  resolveSheetNavigation,
  resolveSheetTargetId,
  type OptimisticSheetParam,
  type SheetCloseMode,
  type SheetExtraParams,
  SHEET_QUERY_KEY,
} from "@/src/shared/lib/interaction/sheet-navigation"

const sheetPushedByPath = new Map<string, boolean>()

function markSheetPushed(pathname: string) {
  sheetPushedByPath.set(pathname, true)
}

function clearSheetPushed(pathname: string) {
  sheetPushedByPath.delete(pathname)
}

function wasSheetPushed(pathname: string) {
  return sheetPushedByPath.get(pathname) === true
}

type NavigateSheetUrlInput = {
  router: ReturnType<typeof useRouter>
  pathname: string
  searchParams: { get(name: string): string | null; toString(): string }
  sheetKey: string
  open: boolean
  id?: string | null
  extraParams?: SheetExtraParams
  clearParams?: readonly string[]
  clearOnOpen?: readonly string[]
  pushOver?: boolean
  closeMode?: SheetCloseMode
}

function navigateSheetUrl({
  router,
  pathname,
  searchParams,
  sheetKey,
  open,
  id,
  extraParams,
  clearParams,
  clearOnOpen,
  pushOver,
  closeMode = "back",
}: NavigateSheetUrlInput) {
  const decision = resolveSheetNavigation({
    pathname,
    searchParams,
    key: sheetKey,
    open,
    id,
    extraParams,
    clearParams,
    clearOnOpen,
    pushOver,
    wasPushed: wasSheetPushed(pathname),
    closeMode,
  })

  switch (decision.action) {
    case "noop":
      return
    case "push":
      markSheetPushed(pathname)
      router.push(decision.url, { scroll: false })
      return
    case "replace":
      router.replace(decision.url, { scroll: false })
      return
    case "back":
      clearSheetPushed(pathname)
      router.back()
  }
}

/**
 * Las opciones llegan en línea (`{ clearOnOpen: ["tab"] }`): una lista nueva
 * en cada render cambiaría la identidad de `setOpen` y volvería a disparar los
 * efectos que la usan como dependencia. Dos listas con el mismo contenido dan
 * la misma referencia.
 */
function useStableParamNames(
  paramNames: readonly string[] | undefined
): readonly string[] | undefined {
  const paramNamesKey = paramNames?.length ? paramNames.join(",") : ""

  return useMemo(
    () => (paramNamesKey ? paramNamesKey.split(",") : undefined),
    [paramNamesKey]
  )
}

export function useSheetParam(
  key: string,
  {
    closeMode = "back",
    clearParams,
    clearOnOpen,
    pushOver = false,
  }: {
    closeMode?: SheetCloseMode
    /** Params de la hoja que se descartan al cerrarla reescribiendo la URL, sin retroceder. */
    clearParams?: readonly string[]
    /** Params de la vista que la hoja no lleva: se descartan al abrirla. */
    clearOnOpen?: readonly string[]
    pushOver?: boolean
  } = {}
) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const [optimistic, setOptimistic] = useState<OptimisticSheetParam | null>(
    null
  )

  const clearParamsNames = useStableParamNames(clearParams)
  const clearOnOpenNames = useStableParamNames(clearOnOpen)

  const url = useMemo(() => readSheetSearch(searchParams), [searchParams])
  const merged = useMemo(
    () => mergeOptimisticSheetParam(key, url, optimistic),
    [key, url, optimistic]
  )

  if (optimistic !== null && merged.dropOptimistic) {
    setOptimistic(null)
  }

  useEffect(() => {
    if (searchParams.get(SHEET_QUERY_KEY) === null) {
      clearSheetPushed(pathname)
    }
  }, [searchParams, pathname])

  const setOpen = useCallback(
    (value: boolean, id?: string | null, extraParams?: SheetExtraParams) => {
      const from = readSheetSearch(searchParams)
      const current = mergeOptimisticSheetParam(key, from, optimistic)
      const nextId = resolveSheetTargetId(id)
      setOptimistic({
        open: value,
        sheetId: nextId === undefined ? current.sheetId : nextId,
        from,
      })
      navigateSheetUrl({
        router,
        pathname,
        searchParams,
        sheetKey: key,
        open: value,
        id: nextId,
        extraParams,
        clearParams: clearParamsNames,
        clearOnOpen: clearOnOpenNames,
        pushOver,
        closeMode,
      })
    },
    [
      searchParams,
      key,
      router,
      pathname,
      optimistic,
      clearParamsNames,
      clearOnOpenNames,
      pushOver,
      closeMode,
    ]
  )

  return { open: merged.open, sheetId: merged.sheetId, setOpen }
}

export { navigateSheetUrl }
export {
  SHEET_ID_QUERY_KEY,
  SHEET_QUERY_KEY,
} from "@/src/shared/lib/interaction/sheet-navigation"
