"use client"

import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { AlertCircle, BrainCircuit, RefreshCw } from "lucide-react"

type IntelligenceScreenErrorProps = {
  onRetry: () => void
}

/** Failed dashboard load of the intelligence screen. */
export function IntelligenceScreenError({
  onRetry,
}: IntelligenceScreenErrorProps) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4 pb-10 md:px-6">
      <SummarySection title="Inteligencia" icon={BrainCircuit}>
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <AlertCircle aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>No se pudo cargar Inteligencia</EmptyTitle>
            <EmptyDescription>
              Revisa tu conexión e inténtalo otra vez.
            </EmptyDescription>
          </EmptyHeader>
          <Button type="button" onClick={onRetry}>
            <RefreshCw aria-hidden="true" /> Reintentar
          </Button>
        </Empty>
      </SummarySection>
    </main>
  )
}
