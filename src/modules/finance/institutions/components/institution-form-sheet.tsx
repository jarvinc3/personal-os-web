"use client"

import { useState } from "react"

import { InstitutionForm } from "@/src/modules/finance/institutions/components/institution-form"
import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"

type InstitutionFormSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (institution: FinanceInstitution) => void
}

/** Hoja anidada: reutiliza `InstitutionForm` dentro de otra hoja que ya está abierta. */
export function InstitutionFormSheet({
  open,
  onOpenChange,
  onCreated,
}: InstitutionFormSheetProps) {
  const [isDirty, setIsDirty] = useState(false)
  const { requestOpenChange, discardChangesDialog } = useDiscardChanges({
    isDirty,
    onOpenChange,
  })

  return (
    <>
      <Drawer open={open} onOpenChange={requestOpenChange}>
        <DrawerContent>
          <SheetHeader
            title="Nueva institución"
            description="Elige una del catálogo o crea la tuya."
          />
          <InstitutionForm
            key={open ? "open" : "closed"}
            surface="sheet"
            onCancel={() => requestOpenChange(false)}
            onDirtyChange={setIsDirty}
            onCreated={onCreated}
            onDone={() => requestOpenChange(false)}
          />
        </DrawerContent>
      </Drawer>
      {discardChangesDialog}
    </>
  )
}
