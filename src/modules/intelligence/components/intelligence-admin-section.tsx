import type { IntelligenceDashboard } from "@/src/modules/intelligence/types/intelligence.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { BrainCircuit, ChevronRightIcon, ShieldCheck } from "lucide-react"
import Link from "next/link"

type IntelligenceAdminSectionProps = {
  role: IntelligenceDashboard["role"]
}

/** Admin-only links to roles and the knowledge queue. */
export function IntelligenceAdminSection({
  role,
}: IntelligenceAdminSectionProps) {
  if (role !== "ADMIN") {
    return null
  }

  return (
    <SummarySection title="Administración" icon={ShieldCheck}>
      <Item
        variant="default"
        render={<Link href={APP_ROUTES.app.intelligenceAdminRoles} />}
      >
        <ItemMedia variant="icon">
          <ShieldCheck />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{"Administrar roles"}</ItemTitle>
          <ItemDescription className="truncate text-xs">
            {"Consulta y cambia los roles de Inteligencia."}
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
          <LinkPendingOverlay />
        </ItemActions>
      </Item>
      <Item
        variant="default"
        render={<Link href={APP_ROUTES.app.intelligenceAdminKnowledge} />}
      >
        <ItemMedia variant="icon">
          <BrainCircuit />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{"Cola de conocimiento"}</ItemTitle>
          <ItemDescription className="truncate text-xs">
            {"Revisa y revierte el conocimiento global."}
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
          <LinkPendingOverlay />
        </ItemActions>
      </Item>
    </SummarySection>
  )
}
