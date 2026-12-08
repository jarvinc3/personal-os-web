"use client"

import { ReleaseNotesList } from "@/src/modules/settings/components/release-notes-list"
import {
  RELEASE_NOTES_SHEET_KEY,
  useReleaseNotesSheet,
} from "@/src/modules/settings/hooks/use-release-notes-sheet"
import { SheetHelpAction } from "@/src/modules/help"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import {
  FLOATING_SHEET_CONTENT_CLASS,
  SHEET_FOOTER_CLASS,
} from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { CheckIcon, XIcon } from "lucide-react"

export type ReleaseNotesSheetProps = {
  /** `null` = primera visita; `undefined` = el perfil aún no responde. */
  lastSeenVersion: string | null | undefined
  onMarkSeen: (version: string) => void
}

/**
 * Hoja global «Novedades» del shell autenticado. La abre la ruta
 * (`?sheet=release-notes-sheet`), que se escribe sola cuando hay versiones sin
 * ver. La última versión vista vive en el perfil.
 */
export function ReleaseNotesSheet({
  lastSeenVersion,
  onMarkSeen,
}: ReleaseNotesSheetProps) {
  const { open, setOpen, outcome } = useReleaseNotesSheet({
    lastSeenVersion,
    onMarkSeen,
  })

  return (
    <Drawer
      open={open}
      swipeDirection="down"
      onOpenChange={(next) => {
        if (!next) {
          setOpen(false)
        }
      }}
    >
      <DrawerContent className={FLOATING_SHEET_CONTENT_CLASS}>
        <SheetHeader
          title="Novedades"
          description={
            outcome.action === "show"
              ? `Cambios desde la versión ${outcome.sinceVersion}`
              : undefined
          }
          actions={<SheetHelpAction sheetKey={RELEASE_NOTES_SHEET_KEY} />}
        />
        <SheetBody>
          {outcome.action === "show" ? (
            <ReleaseNotesList
              entries={outcome.entries}
              olderCount={outcome.olderCount}
            />
          ) : null}
          <Button
            className="flex-1 rounded-full py-2"
            onClick={() => setOpen(false)}
          >
            <CheckIcon data-icon="inline-start" />
            Entendido
          </Button>
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => setOpen(false)}
          >
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
