"use client"

import { AgentChatTriggerButton } from "@/src/shared/components/agent-chat/agent-chat-launcher"
import { GlossaryTermDefinition } from "@/src/modules/help/components/glossary-term-definition"
import { glossaryTermsForSlugs } from "@/src/modules/help/lib/glossary-terms"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { XIcon } from "lucide-react"

type GlossaryTermsDialogProps = {
  slugs: readonly string[]
  open: boolean
  onOpenChange: (open: boolean) => void
  closeLabel?: string
  showAgentButton?: boolean
}

export function GlossaryTermsDialog({
  slugs,
  open,
  onOpenChange,
  closeLabel = "Cerrar",
  showAgentButton = false,
}: GlossaryTermsDialogProps) {
  const terms = glossaryTermsForSlugs(slugs)
  if (terms.length === 0) {
    return null
  }
  const singleTerm = terms.length === 1

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title={singleTerm ? terms[0].term : "Glosario"}
          description={
            singleTerm
              ? "Glosario"
              : "Definiciones de los conceptos de esta hoja"
          }
        />
        <SheetBody>
          <div className="flex flex-col gap-4">
            {terms.map((term) => (
              <GlossaryTermDefinition
                key={term.slug}
                term={term}
                showTermTitle={!singleTerm}
                onNavigate={() => onOpenChange(false)}
              />
            ))}
            {showAgentButton ? (
              <AgentChatTriggerButton
                withLabel
                label="Preguntar al agente"
                className="w-full"
              />
            ) : null}
          </div>
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            {closeLabel}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
