"use client"

import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SheetHeaderMenu } from "@/src/shared/components/sheets/sheet-header-menu"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import type { ReviewQueueFilters } from "@/src/modules/intelligence/lib/review/review-queue-filters"
import { CalendarDaysIcon, CheckIcon, EraserIcon, XIcon } from "lucide-react"

import { ReviewDateField } from "./review-filter-date-field"
import { ReviewFiltersClassificationSection } from "./review-filters-classification-section"
import { ReviewFiltersMailSection } from "./review-filters-mail-section"
import { ReviewFiltersQueueSection } from "./review-filters-queue-section"
import { useReviewFiltersDraft } from "./use-review-filters-draft"

type ReviewFiltersSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters: ReviewQueueFilters
  onApply: (patch: Partial<ReviewQueueFilters>) => void
}

export function ReviewFiltersSheet(props: ReviewFiltersSheetProps) {
  return (
    <ReviewFiltersSheetForm key={props.open ? "open" : "closed"} {...props} />
  )
}

function ReviewFiltersSheetForm({
  open,
  onOpenChange,
  filters,
  onApply,
}: ReviewFiltersSheetProps) {
  const formatLocale = useFormatLocale()
  const draftState = useReviewFiltersDraft({ filters, onApply })
  const { draft } = draftState

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Filtros de revisión"
          description="Combina filtros para acotar los correos de esta pestaña."
          actions={
            <SheetHeaderMenu
              label="Opciones de filtros"
              actions={[
                {
                  id: "clear",
                  label: "Limpiar filtros",
                  icon: EraserIcon,
                  onSelect: draftState.clearDraft,
                },
              ]}
            />
          }
        />
        <SheetBody>
          <div className="flex flex-col gap-4">
            <ReviewFiltersQueueSection
              tab={filters.tab}
              draft={draft}
              onPatch={draftState.patchDraft}
            />
            <ReviewFiltersMailSection
              draft={draft}
              onPatch={draftState.patchDraft}
            />
            <SummarySection title="Fecha del correo" icon={CalendarDaysIcon}>
              <ReviewDateField
                label="Desde"
                value={draft.dateFrom}
                locale={formatLocale}
                onChange={(day) => draftState.changeDate("dateFrom", day)}
              />
              <ReviewDateField
                label="Hasta"
                value={draft.dateTo}
                locale={formatLocale}
                onChange={(day) => draftState.changeDate("dateTo", day)}
              />
            </SummarySection>
            <ReviewFiltersClassificationSection
              draft={draft}
              onPatch={draftState.patchDraft}
              confidenceMin={draftState.confidenceMin}
              confidenceMax={draftState.confidenceMax}
              confidenceError={draftState.confidenceError}
              onConfidenceMinChange={draftState.setConfidenceMin}
              onConfidenceMaxChange={draftState.setConfidenceMax}
            />
          </div>
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            <XIcon data-icon="inline-start" /> Cancelar
          </Button>
          <Button
            type="button"
            className="flex-1"
            onClick={draftState.applyDraft}
          >
            <CheckIcon data-icon="inline-start" /> Aplicar
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
