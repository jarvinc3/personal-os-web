"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import {
  BrainCircuitIcon,
  ChartPieIcon,
  MailIcon,
  MailXIcon,
  TriangleAlertIcon,
  type LucideIcon,
} from "lucide-react"

import {
  Money,
  useFinanceEnabled,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance"
import { useAgentProposal } from "@/src/modules/intelligence/hooks/agent/use-agent-proposal"
import { AgentActionAmounts } from "@/src/modules/intelligence/components/agent/chat/action-card/agent-action-amounts"
import { AgentActionCardHeader } from "@/src/modules/intelligence/components/agent/chat/action-card/agent-action-card-header"
import { AgentActionDecision } from "@/src/modules/intelligence/components/agent/chat/action-card/agent-action-decision"
import { AgentActionIrreversibleNotice } from "@/src/modules/intelligence/components/agent/chat/action-card/agent-action-irreversible-notice"
import { AgentActionPreviewBlock } from "@/src/modules/intelligence/components/agent/chat/action-card/agent-action-preview-block"
import { AgentActionStateNotice } from "@/src/modules/intelligence/components/agent/chat/action-card/agent-action-state-notice"
import {
  agentActionOffersKnowledgeExport,
  agentPreviewIsIrreversible,
  readAgentActionSource,
  type AgentActionMailSource,
  type AgentActionPreview,
  type AgentActionState,
  type AgentActionView,
  type AgentPreviewActionView,
} from "@/src/modules/intelligence/lib/agent/agent-actions"
import { agentModuleLabel } from "@/src/modules/intelligence/lib/shared/agent-module-label"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import {
  Source,
  Sources,
  SourcesContent,
} from "@/src/shared/components/ai-elements/sources"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { Item } from "@/src/shared/components/ui/item"
import { MODULE_REGISTRY } from "@/src/shared/constants/module-registry"
import { cn } from "@/src/shared/lib/utils"

/**
 * Correo del que salió la propuesta: asunto, remitente y fecha, con el enlace a
 * la vista del correo. Si el correo ya no existe, un aviso ocupa su lugar y la
 * propuesta se confirma igual.
 */
function AgentActionSource({
  source,
}: {
  source: AgentActionMailSource | null
}) {
  const formatLocale = useFormatLocale()
  const view = readAgentActionSource(source, formatLocale)

  if (!view) {
    return null
  }

  if (view.kind === "unavailable") {
    return (
      <p
        data-slot="agent-action-source-unavailable"
        className="flex min-w-0 items-center gap-2 text-[12px] text-muted-foreground"
      >
        <MailXIcon aria-hidden="true" className="size-3.5 shrink-0" />
        <span className="min-w-0">
          El correo de origen ya no está disponible
        </span>
      </p>
    )
  }

  return (
    <Sources defaultOpen>
      <SourcesContent>
        <Source
          render={<Link href={view.href} />}
          href={view.href}
          icon={MailIcon}
          title={view.subject}
          description={view.detail}
          aria-label={view.label}
          overlay={<LinkPendingOverlay />}
        />
      </SourcesContent>
    </Sources>
  )
}

type AgentActionCardProps = {
  action: AgentActionView
  compact?: boolean
}

type AgentActionCardModel = {
  display: FinanceMoneyDisplay
  icon: LucideIcon
  title: string
  subtitle: string
  appliedText: ReactNode
  cancelledText: string
  canDecide: boolean
  canRetry: boolean
  offersExport: boolean
}

/** Icono de cada módulo con acciones del agente; la IA usa el del agente. */
const MODULE_ICON: Record<string, LucideIcon> = {
  finance: MODULE_REGISTRY.finance.icon,
  agenda: MODULE_REGISTRY.agenda.icon,
  projects: MODULE_REGISTRY.projects.icon,
  health: MODULE_REGISTRY.health.icon,
  "keep-awake": MODULE_REGISTRY.keepAwake.icon,
}

function proposalIcon(
  action: AgentPreviewActionView,
  preview: AgentActionPreview
): LucideIcon {
  if (agentPreviewIsIrreversible(preview)) {
    return TriangleAlertIcon
  }
  return MODULE_ICON[action.targetModule ?? ""] ?? BrainCircuitIcon
}

/**
 * Qué pinta y qué decide la tarjeta. La de presupuesto sigue igual; la de una
 * propuesta con vista previa lleva el icono de su módulo y, si es irreversible,
 * el de alerta. Una propuesta cerrada por el back no se aplica otra vez, y
 * Reintentar sigue siendo el botón de la tarjeta de presupuesto.
 */
function cardModel({
  action,
  preview,
  state,
  failure,
  closed,
  baseCurrency,
  locale,
}: {
  action: AgentActionView
  preview: AgentActionPreview | null
  state: AgentActionState
  failure: string | null
  closed: boolean
  baseCurrency: string
  locale: string
}): AgentActionCardModel {
  const display: FinanceMoneyDisplay = {
    currency:
      action.kind === "budget" && action.currency
        ? action.currency
        : baseCurrency,
    // La card es un resumen compacto, como el mockup: sin centavos.
    showCents: false,
    compactNumbers: false,
    locale,
  }
  const common = {
    display,
    canDecide:
      !closed &&
      (state === "pending" || state === "failed" || state === "forbidden"),
    canRetry: action.kind === "budget" && state === "failed" && !failure,
  }

  if (action.kind === "budget") {
    return {
      ...common,
      icon: ChartPieIcon,
      title: `Presupuesto ${action.categoryName}`,
      subtitle: "Propuesta del agente",
      appliedText: (
        <>
          Tope actualizado a{" "}
          <Money value={action.proposedLimit} display={display} />.
        </>
      ),
      cancelledText: "Propuesta descartada. No se cambió el tope.",
      offersExport: false,
    }
  }

  if (action.kind === "irreversible") {
    return {
      ...common,
      icon: TriangleAlertIcon,
      title: agentModuleLabel(action.targetModule),
      subtitle: "Requiere tu confirmación",
      appliedText: "La propuesta se aplicó.",
      cancelledText: "Propuesta descartada. No se aplicó nada.",
      offersExport: false,
    }
  }

  const currentPreview = preview ?? action.preview
  return {
    ...common,
    icon: proposalIcon(action, currentPreview),
    title: agentModuleLabel(action.targetModule),
    subtitle: "Requiere tu confirmación",
    appliedText: "La propuesta se aplicó.",
    cancelledText: "Propuesta descartada. No se aplicó nada.",
    offersExport: agentActionOffersKnowledgeExport(action),
  }
}

/**
 * Tarjeta de confirmación de una propuesta del agente. La de presupuesto pinta
 * el tope; cualquier propuesta con vista previa pinta lo que va a afectar.
 */
export function AgentActionCard({
  action,
  compact = false,
}: AgentActionCardProps) {
  const { config, formatLocale } = useFinanceEnabled()
  const proposal = useAgentProposal(action)
  const { state } = proposal
  const model = cardModel({
    action,
    preview: proposal.preview,
    state,
    failure: proposal.failure,
    closed: proposal.closed,
    baseCurrency: config.baseCurrency,
    locale: formatLocale,
  })

  return (
    <Item
      variant="outline"
      className={cn(
        "flex-col items-stretch gap-2.5 rounded-2xl bg-card/90 p-3 shadow-sm",
        compact && "p-2.5"
      )}
    >
      <AgentActionCardHeader
        icon={model.icon}
        title={model.title}
        subtitle={model.subtitle}
        state={state}
      />

      {action.kind === "budget" ? (
        <>
          <AgentActionAmounts action={action} display={model.display} />
          <p className="text-[12.5px] leading-relaxed text-muted-foreground">
            {action.reason ??
              "El agente propone ajustar el tope de esta categoría. Confirma para aplicarlo."}
          </p>
        </>
      ) : action.kind === "preview" ? (
        <AgentActionPreviewBlock
          preview={proposal.preview ?? action.preview}
          changed={proposal.changed && state === "pending"}
          offersExport={model.offersExport}
        />
      ) : (
        <AgentActionIrreversibleNotice warning={action.warning} />
      )}

      <AgentActionSource source={action.source} />

      <AgentActionStateNotice
        state={state}
        failure={proposal.failure}
        appliedText={model.appliedText}
        cancelledText={model.cancelledText}
        closed={proposal.closed}
      />

      <AgentActionDecision
        showDecide={model.canDecide}
        showRetry={model.canRetry}
        isBusy={proposal.isBusy}
        onConfirm={() => void proposal.confirm()}
        onCancel={() => void proposal.cancel()}
      />
    </Item>
  )
}
