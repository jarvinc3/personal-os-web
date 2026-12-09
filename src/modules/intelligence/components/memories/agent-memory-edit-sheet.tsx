"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { SaveIcon, XIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"

import { AgentMemoryDiscardDialog } from "@/src/modules/intelligence/components/memories/agent-memory-discard-dialog"
import { AgentMemoryEditField } from "@/src/modules/intelligence/components/memories/agent-memory-edit-field"
import { useUpdateAgentMemory } from "@/src/modules/intelligence/hooks/memories/use-agent-memories"
import { agentMemoryErrorMessage } from "@/src/modules/intelligence/lib/memories/agent-memories"
import {
  agentMemorySchema,
  buildAgentMemoryPayload,
  type AgentMemoryFormValues,
} from "@/src/modules/intelligence/lib/memories/agent-memory-form"
import type { AgentMemory } from "@/src/modules/intelligence/types/memories.types"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"

type AgentMemoryEditSheetProps = {
  open: boolean
  memory: AgentMemory
  onOpenChange: (open: boolean) => void
}

export function AgentMemoryEditSheet({
  open,
  memory,
  onOpenChange,
}: AgentMemoryEditSheetProps) {
  const updateMemory = useUpdateAgentMemory()
  const [discardOpen, setDiscardOpen] = useState(false)
  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<AgentMemoryFormValues>({
    resolver: zodResolver(agentMemorySchema),
    defaultValues: { content: memory.content },
    mode: "onTouched",
  })
  const isPending = updateMemory.isPending

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isDirty) {
      setDiscardOpen(true)
      return
    }

    onOpenChange(nextOpen)
  }

  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const onSubmit = submitForm(async (values) => {
    try {
      await updateMemory.mutateAsync({
        memoryId: memory.id,
        content: buildAgentMemoryPayload(values).content,
      })
      appToast.success({ text1: "Dato actualizado" })
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: agentMemoryErrorMessage(error) })
    }
  })

  return (
    <>
      <Drawer open={open} onOpenChange={handleOpenChange}>
        <DrawerContent>
          <SheetHeader
            title="Editar dato"
            description="El agente recordará esta frase en las próximas respuestas."
            pending={isPending}
          />
          <SheetBody pending={isPending}>
            <AgentMemoryEditField
              control={control}
              errorMessage={errors.content?.message}
              disabled={isPending}
            />
          </SheetBody>
          {!isPending ? (
            <DrawerFooter className={SHEET_FOOTER_CLASS}>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => handleOpenChange(false)}
              >
                <XIcon className="size-4 shrink-0" aria-hidden="true" />
                Cancelar
              </Button>
              <Button
                className="flex-1"
                disabled={!isDirty}
                onClick={() => void onSubmit()}
              >
                <SaveIcon className="size-4 shrink-0" aria-hidden="true" />
                Guardar
              </Button>
            </DrawerFooter>
          ) : null}
        </DrawerContent>
      </Drawer>

      <AgentMemoryDiscardDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        onDiscard={() => {
          setDiscardOpen(false)
          onOpenChange(false)
        }}
      />
    </>
  )
}
