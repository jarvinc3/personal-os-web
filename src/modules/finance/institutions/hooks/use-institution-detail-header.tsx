"use client"

import { MoreVerticalIcon } from "lucide-react"
import { useEffect, useMemo, useRef } from "react"

import type { useInstitutionDetail } from "@/src/modules/finance/institutions/hooks/use-institution-detail"
import { Button } from "@/src/shared/components/ui/button"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"

type InstitutionDetailHeaderInput = {
  detail: Pick<
    ReturnType<typeof useInstitutionDetail>,
    "backHref" | "institution" | "accent"
  >
  onOpenOptions: () => void
}

export function useInstitutionDetailHeader({
  detail,
  onOpenOptions,
}: InstitutionDetailHeaderInput) {
  const onBack = useBackTo(detail.backHref)
  const onOpenOptionsRef = useRef(onOpenOptions)

  useEffect(() => {
    onOpenOptionsRef.current = onOpenOptions
  }, [onOpenOptions])

  // La acción se crea una vez: una referencia nueva en cada render reescribe el
  // estado del encabezado y React corta la vista por bucle.
  const headerActions = useMemo(
    () => (
      <Button
        variant="outline"
        size="icon"
        className="size-9 rounded-full"
        aria-label="Opciones de la institución"
        onClick={() => onOpenOptionsRef.current()}
      >
        <MoreVerticalIcon className="size-4.5" />
      </Button>
    ),
    []
  )

  usePageHeader(
    {
      variant: "secondary",
      title: "Detalles de la institución",
      onBack,
      actions: headerActions,
      accentColor: detail.accent,
    },
    [onBack, detail.institution?.id, detail.accent, headerActions]
  )
}
