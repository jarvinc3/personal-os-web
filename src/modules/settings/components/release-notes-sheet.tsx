"use client"

import { ReleaseNotesList } from "@/src/modules/settings/components/release-notes-list"
import {
  RELEASE_NOTES_SHEET_KEY,
  useReleaseNotesSheet,
} from "@/src/modules/settings/hooks/use-release-notes-sheet"
import { SheetHelpAction } from "@/src/modules/help"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SheetHeaderMenu } from "@/src/shared/components/sheets/sheet-header-menu"
import { FLOATING_SHEET_CONTENT_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"
import { CheckIcon } from "lucide-react"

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
          actions={
            <>
              <SheetHelpAction sheetKey={RELEASE_NOTES_SHEET_KEY} />
              <SheetHeaderMenu
                label="Opciones de novedades"
                actions={[
                  {
                    id: "seen",
                    label: "Entendido",
                    icon: CheckIcon,
                    onSelect: () => setOpen(false),
                  },
                ]}
              />
            </>
          }
          onClose={() => setOpen(false)}
        />
        <SheetBody>
          {outcome.action === "show" ? (
            <ReleaseNotesList
              entries={outcome.entries}
              olderCount={outcome.olderCount}
            />
          ) : null}
        </SheetBody>
      </DrawerContent>
    </Drawer>
  )
}
