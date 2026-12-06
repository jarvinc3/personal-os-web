"use client"

import { InfoIcon } from "lucide-react"

import { SummarySection } from "@/src/shared/components/data-display/summary"

type DescriptionSectionProps = {
  description: string
  whenToUse: string
  whenNotToUse: string
}

export function DescriptionSection({
  description,
  whenToUse,
  whenNotToUse,
}: DescriptionSectionProps) {
  return (
    <SummarySection title="Descripción" icon={InfoIcon}>
      <div className="flex flex-col gap-2 p-2 text-sm">
        <p>{description}</p>
        <p>
          <span className="font-medium">Cuándo usarlo. </span>
          {whenToUse}
        </p>
        <p>
          <span className="font-medium">Cuándo no. </span>
          {whenNotToUse}
        </p>
      </div>
    </SummarySection>
  )
}
