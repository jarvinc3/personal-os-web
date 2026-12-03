"use client"

import { SparklesIcon } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"

export function AgentChatThreadEmpty({
  contextLabel,
}: {
  contextLabel: string
}) {
  return (
    <Empty className="py-10">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SparklesIcon />
        </EmptyMedia>
        <EmptyTitle>Pregúntale al agente</EmptyTitle>
        <EmptyDescription>
          Usa el contexto de {contextLabel} para responder con tus datos.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
