"use client"

import { MoreVerticalIcon } from "lucide-react"

import type { useInstitutionDetail } from "@/src/modules/finance/institutions/hooks/use-institution-detail"
import { Button } from "@/src/shared/components/ui/button"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"

type InstitutionDetailHeaderInput = {
  detail: ReturnType<typeof useInstitutionDetail>
  onOpenOptions: () => void
}

export function useInstitutionDetailHeader({
  detail,
  onOpenOptions,
}: InstitutionDetailHeaderInput) {
  const onBack = useBackTo(detail.backHref)

  usePageHeader(
    {
      variant: "secondary",
      title: "Detalles de la institución",
      onBack,
      actions: (
        <Button
          variant="outline"
          size="icon"
          className="size-9 rounded-full"
          aria-label="Opciones de la institución"
          onClick={onOpenOptions}
        >
          <MoreVerticalIcon className="size-4.5" />
        </Button>
      ),
      accentColor: detail.accent,
    },
    [onBack, detail.institution?.id, detail.accent, onOpenOptions]
  )
}
