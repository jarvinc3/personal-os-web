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
import { BrainCircuit, ChevronRightIcon } from "lucide-react"
import Link from "next/link"

/** Link to the knowledge explorer. */
export function IntelligenceKnowledgeSection() {
  return (
    <SummarySection title="Conocimiento" icon={BrainCircuit}>
      <Item
        variant="default"
        render={<Link href={APP_ROUTES.app.intelligenceKnowledge} />}
      >
        <ItemMedia variant="icon">
          <BrainCircuit />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{"Explorar conocimiento"}</ItemTitle>
          <ItemDescription className="truncate text-xs">
            {"Consulta, exporta y borra lo que la IA aprendió de tus correos."}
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
