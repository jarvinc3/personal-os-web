"use client"

import {
  LATEST_RELEASE_VERSION,
  RELEASE_NOTES,
} from "@/src/shared/constants/release-notes"
import {
  SHEET_QUERY_KEY,
  useSheetParam,
} from "@/src/shared/hooks/use-sheet-params"
import {
  readCachedSeenVersion,
  resolveReleaseNotesOutcome,
  subscribeSeenVersion,
  writeCachedSeenVersion,
} from "@/src/shared/lib/release-notes-format"
import { useSearchParams } from "next/navigation"
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react"

export const RELEASE_NOTES_SHEET_KEY = "release-notes-sheet"

function readCachedSnapshot(): string | null {
  return readCachedSeenVersion(window.localStorage)
}

/** Durante el render del servidor no hay `localStorage`: la hoja nace cerrada. */
function getServerCachedSnapshot(): string | null {
  return null
}

type UseReleaseNotesSheetInput = {
  /** `null` = primera visita; `undefined` = el perfil aún no responde. */
  lastSeenVersion: string | null | undefined
  onMarkSeen: (version: string) => void
}

/**
 * Estado de la hoja «Novedades»: decide si se abre, la abre cuando la ruta está
 * libre y marca la versión vista al cerrarla. `localStorage` es solo la caché
 * que evita mostrarla mientras el perfil carga.
 */
export function useReleaseNotesSheet({
  lastSeenVersion,
  onMarkSeen,
}: UseReleaseNotesSheetInput) {
  const cachedSeenVersion = useSyncExternalStore(
    subscribeSeenVersion,
    readCachedSnapshot,
    getServerCachedSnapshot
  )
  const releaseNotesSheet = useSheetParam(RELEASE_NOTES_SHEET_KEY)
  const openSheetKey = useSearchParams().get(SHEET_QUERY_KEY)
  const sheetOpen = releaseNotesSheet.open
  const setSheetOpen = releaseNotesSheet.setOpen
  const markedVersion = useRef<string | null>(null)
  const wasShown = useRef(false)

  const outcome = resolveReleaseNotesOutcome({
    serverSeenVersion: lastSeenVersion,
    cachedSeenVersion,
    currentVersion: LATEST_RELEASE_VERSION,
    entries: RELEASE_NOTES,
  })
  const open = outcome.action === "show" && sheetOpen

  const markCurrentVersionSeen = useCallback(() => {
    if (markedVersion.current === LATEST_RELEASE_VERSION) {
      return
    }
    markedVersion.current = LATEST_RELEASE_VERSION
    writeCachedSeenVersion(window.localStorage, LATEST_RELEASE_VERSION)
    onMarkSeen(LATEST_RELEASE_VERSION)
  }, [onMarkSeen])

  useEffect(() => {
    if (outcome.action === "mark-seen") {
      markCurrentVersionSeen()
    }
  }, [outcome.action, markCurrentVersionSeen])

  // La ruta solo admite una hoja: «Novedades» espera a que se cierre la otra.
  // Una vez marcada en esta sesión no vuelve a abrirse, aunque el perfil no la
  // haya guardado todavía.
  useEffect(() => {
    if (outcome.action !== "show" || sheetOpen || openSheetKey !== null) {
      return
    }
    if (markedVersion.current === LATEST_RELEASE_VERSION) {
      return
    }
    setSheetOpen(true)
  }, [outcome.action, openSheetKey, setSheetOpen, sheetOpen])

  // Un enlace a esta hoja sin novedades que mostrar deja la URL limpia.
  useEffect(() => {
    if (outcome.action === "show" || outcome.action === "wait" || !sheetOpen) {
      return
    }
    setSheetOpen(false)
  }, [outcome.action, setSheetOpen, sheetOpen])

  // Cerrar la hoja, sea con «Entendido» o con Atrás, marca la versión actual.
  useEffect(() => {
    if (open) {
      wasShown.current = true
      return
    }
    if (!wasShown.current) {
      return
    }
    wasShown.current = false
    markCurrentVersionSeen()
  }, [open, markCurrentVersionSeen])

  return { open, setOpen: setSheetOpen, outcome }
}
