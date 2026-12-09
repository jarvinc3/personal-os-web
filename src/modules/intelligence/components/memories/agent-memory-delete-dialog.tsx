"use client"

import { Trash2Icon, XIcon } from "lucide-react"

import { useDeleteAgentMemory } from "@/src/modules/intelligence/hooks/memories/use-agent-memories"
import { agentMemoryErrorMessage } from "@/src/modules/intelligence/lib/memories/agent-memories"
import type { AgentMemory } from "@/src/modules/intelligence/types/memories.types"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/src/shared/components/ui/alert-dialog"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type AgentMemoryDeleteDialogProps = {
  memory: AgentMemory | null
  onOpenChange: (open: boolean) => void
}

export function AgentMemoryDeleteDialog({
  memory,
  onOpenChange,
}: AgentMemoryDeleteDialogProps) {
  const deleteMemory = useDeleteAgentMemory()
  const isPending = deleteMemory.isPending

  return (
    <AlertDialog
      open={memory !== null}
      onOpenChange={(open) => {
        if (!isPending) {
          onOpenChange(open)
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Trash2Icon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>¿Borrar este dato?</AlertDialogTitle>
          <AlertDialogDescription>
            «{memory?.content}» dejará de estar en lo que el agente recuerda. No
            se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={() => {
              if (!memory) {
                return
              }

              deleteMemory.mutate(memory.id, {
                onSuccess: () => {
                  appToast.success({ text1: "Dato borrado" })
                  onOpenChange(false)
                },
                onError: (error) => {
                  appToast.error({ text1: agentMemoryErrorMessage(error) })
                },
              })
            }}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {isPending ? "Borrando..." : "Borrar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
