"use client"

import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SheetHelpAction } from "@/src/modules/help"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"

import { MonitorPlay } from "lucide-react"

type KeepAwakeAlertSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function KeepAwakeAlertSheet({
  open,
  onOpenChange,
}: KeepAwakeAlertSheetProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Cómo funciona"
          description="Keep Awake mantiene la pantalla despierta en esta ventana."
          actions={<SheetHelpAction sheetKey="keep-awake-alert-sheet" />}
          onClose={() => onOpenChange(false)}
        />
        <SheetBody>
          <Alert>
            <MonitorPlay />
            <AlertTitle>Miniplayer no disponible</AlertTitle>
            <AlertDescription>
              Document Picture-in-Picture no está disponible en este navegador.
              Puedes activar Keep Awake igual; el bloqueo funciona en esta
              pestaña.
            </AlertDescription>
          </Alert>
        </SheetBody>
      </DrawerContent>
    </Drawer>
  )
}
