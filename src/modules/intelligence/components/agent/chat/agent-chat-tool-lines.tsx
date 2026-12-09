"use client"

import { CircleAlertIcon, WrenchIcon } from "lucide-react"

import { agentToolGroupLabel } from "@/src/modules/intelligence/lib/agent/agent-chat-tools"
import type { AgentChatToolLine } from "@/src/modules/intelligence/types/agent-chat.types"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/src/shared/components/ai-elements/trace"

/** A partir de dos consultas el turno se agrupa y se puede plegar. */
const GROUP_FROM_TOOLS = 2

function toolLineStatus(status: AgentChatToolLine["status"]) {
  if (status === "running") {
    return "running" as const
  }
  if (status === "error") {
    return "error" as const
  }
  return undefined
}

function ToolLine({ tool }: { tool: AgentChatToolLine }) {
  return (
    <TraceLine status={toolLineStatus(tool.status)}>
      <TraceIcon>
        {tool.status === "error" ? <CircleAlertIcon /> : <WrenchIcon />}
      </TraceIcon>
      <TraceTitle>{tool.label}</TraceTitle>
    </TraceLine>
  )
}

function ToolLines({ tools }: { tools: readonly AgentChatToolLine[] }) {
  return (
    <Trace>
      {tools.map((tool) => (
        <ToolLine key={tool.callId} tool={tool} />
      ))}
    </Trace>
  )
}

/**
 * Lo que el agente consultó o aplicó en este turno. Una consulta sola va en su
 * línea; varias se pliegan al terminar y se abren al tocarlas. Mientras alguna
 * corre, quedan a la vista para contar el avance.
 */
export function AgentChatToolLines({
  tools,
}: {
  tools: readonly AgentChatToolLine[] | undefined
}) {
  if (!tools || tools.length === 0) {
    return null
  }

  const runs = tools.some((tool) => tool.status === "running")
  if (tools.length < GROUP_FROM_TOOLS || runs) {
    return (
      <div aria-live="polite">
        <ToolLines tools={tools} />
      </div>
    )
  }

  return (
    <Trace>
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceIcon>
            <WrenchIcon />
          </TraceIcon>
          <TraceTitle>{agentToolGroupLabel(tools)}</TraceTitle>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <ToolLines tools={tools} />
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
