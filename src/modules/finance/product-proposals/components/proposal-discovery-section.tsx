"use client"

import { MailSearchIcon, ScanSearchIcon } from "lucide-react"

import { discoverySummary } from "@/src/modules/finance/product-proposals/lib/discovery-summary"
import type { EmailProductProposalDiscovery } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"

type ProposalDiscoverySectionProps = {
  discovery: EmailProductProposalDiscovery | null
  limitNote: string | null
  isSearching: boolean
  onDiscover: () => void
}

export function ProposalDiscoverySection({
  discovery,
  limitNote,
  isSearching,
  onDiscover,
}: ProposalDiscoverySectionProps) {
  return (
    <SummarySection title="Propuestas de correo" icon={MailSearchIcon}>
      <p className="px-1 text-sm text-muted-foreground">
        Sugerencias a partir de correos de tus bancos ya guardados que no se
        pudieron asignar a un producto. No se lee Gmail en vivo. Nada se crea
        hasta que lo apruebes.
      </p>
      <Button
        type="button"
        className="w-full"
        disabled={isSearching}
        onClick={onDiscover}
      >
        {isSearching ? (
          <Spinner className="size-4" />
        ) : (
          <ScanSearchIcon className="size-4 shrink-0" aria-hidden />
        )}
        Buscar en correos
      </Button>
      {discovery ? (
        <Alert role="status">
          <MailSearchIcon aria-hidden />
          <AlertTitle>Búsqueda terminada</AlertTitle>
          <AlertDescription>
            <p>{discoverySummary(discovery)}</p>
            {limitNote ? <p>{limitNote}</p> : null}
          </AlertDescription>
        </Alert>
      ) : null}
    </SummarySection>
  )
}
