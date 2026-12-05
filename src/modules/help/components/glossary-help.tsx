"use client"

import { AgentChatTriggerButton } from "@/src/shared/components/agent-chat/agent-chat-launcher"
import { GlossaryTermsDialog } from "@/src/modules/help/components/glossary-terms-sheet"
import { glossaryTermsForSlugs } from "@/src/modules/help/lib/glossary-terms"
import {
  glossarySlugsForSheet,
  glossaryPickerKey,
} from "@/src/modules/help/lib/sheet-glossary"
import { Button } from "@/src/shared/components/ui/button"
import { usePicker } from "@/src/shared/hooks/use-picker"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import { HelpCircleIcon } from "lucide-react"

type GlossaryHelpButtonProps = {
  slug: string
  label?: string
  className?: string
}

/** The "?" beside a concept; it opens the same glossary entry everywhere. */
export function GlossaryHelpButton({
  slug,
  label,
  className,
}: GlossaryHelpButtonProps) {
  const glossaryPicker = usePicker<string>("")
  const pickerKey = glossaryPickerKey(slug)
  const terms = glossaryTermsForSlugs([slug])
  if (terms.length === 0) {
    return null
  }
  const term = terms[0]
  const open = glossaryPicker.picker === pickerKey

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={cn(PRESSABLE_CLASS, "text-muted-foreground", className)}
        aria-label={label ?? `Qué significa ${term.term}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => glossaryPicker.openPicker(pickerKey)}
      >
        <HelpCircleIcon className="size-4" aria-hidden />
      </Button>
      <SheetGlossaryDialog
        slugs={[slug]}
        open={open}
        onOpenChange={glossaryPicker.closeHandlerFor(pickerKey)}
      />
    </>
  )
}

type SheetGlossaryDialogProps = {
  slugs: readonly string[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

function SheetGlossaryDialog({
  slugs,
  open,
  onOpenChange,
}: SheetGlossaryDialogProps) {
  return (
    <GlossaryTermsDialog
      slugs={slugs}
      open={open}
      onOpenChange={onOpenChange}
      showAgentButton
    />
  )
}

type SheetHelpActionProps = {
  sheetKey: string
  className?: string
}

/**
 * Botón derecho del header de una hoja: «?» con los términos del mapa o el
 * icono del agente cuando la hoja no explica conceptos.
 */
export function SheetHelpAction({ sheetKey, className }: SheetHelpActionProps) {
  const slugs = glossarySlugsForSheet(sheetKey)
  const glossaryPicker = usePicker<string>("")
  const pickerKey = glossaryPickerKey(sheetKey)
  const open = glossaryPicker.picker === pickerKey

  if (slugs.length === 0) {
    return <AgentChatTriggerButton className={className} />
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={cn(PRESSABLE_CLASS, "text-muted-foreground", className)}
        aria-label="Ver los conceptos de esta hoja"
        aria-haspopup="dialog"
        aria-expanded={open}
        data-sheet-glossary-opener={sheetKey}
        onClick={() => glossaryPicker.openPicker(pickerKey)}
      >
        <HelpCircleIcon className="size-4" aria-hidden />
      </Button>
      <SheetGlossaryDialog
        slugs={slugs}
        open={open}
        onOpenChange={glossaryPicker.closeHandlerFor(pickerKey)}
      />
    </>
  )
}
