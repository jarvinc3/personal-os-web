"use client"

import { SETTINGS_REGISTRY } from "@/src/modules/settings/constants/settings-metadata"
import { WipeBranchRow } from "@/src/modules/settings/components/wipe-branch-row"
import type { WipeSection } from "@/src/modules/settings/lib/wipe/wipe-branches"
import { FINANCE_BALANCES_BRANCH } from "@/src/modules/settings/types/wipe.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Checkbox } from "@/src/shared/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldMedia,
} from "@/src/shared/components/ui/field"
import { cn } from "@/src/shared/lib/utils"
import { Layers, ListChecks } from "lucide-react"
import { useId } from "react"

const WIPE_ACCENT = SETTINGS_REGISTRY.danger.accent

type WipeBranchListProps = {
  sections: WipeSection[]
  appliedIds: readonly string[]
  allSelected: boolean
  hasSelection: boolean
  disabled: boolean
  balanceScopeLabel: string
  onToggleAll: (checked: boolean) => void
  onToggleBranch: (branchId: string, checked: boolean) => void
  onPickInstitution: () => void
}

export function WipeBranchList({
  sections,
  appliedIds,
  allSelected,
  hasSelection,
  disabled,
  balanceScopeLabel,
  onToggleAll,
  onToggleBranch,
  onPickInstitution,
}: WipeBranchListProps) {
  const idPrefix = useId()
  const selectAllCheckboxId = `${idPrefix}-all`

  return (
    <>
      <SummarySection title="Ramas de datos" icon={Layers}>
        <Field
          orientation="horizontal"
          className={cn("min-h-[52px] px-3 py-3", disabled && "opacity-50")}
          aria-disabled={disabled || undefined}
        >
          <FieldMedia icon={ListChecks} color={WIPE_ACCENT} />
          <FieldContent className="gap-0.5">
            <FieldLabel
              htmlFor={selectAllCheckboxId}
              className="text-sm leading-snug font-normal md:text-base"
            >
              Seleccionar todo (excepto cuenta)
            </FieldLabel>
            <FieldDescription className="text-xs">
              Marca todas las ramas con datos.
            </FieldDescription>
          </FieldContent>
          <Checkbox
            id={selectAllCheckboxId}
            checked={allSelected}
            indeterminate={hasSelection && !allSelected}
            onCheckedChange={(value) => onToggleAll(value === true)}
            disabled={disabled}
          />
        </Field>
      </SummarySection>

      {sections.map((section) => (
        <SummarySection
          key={section.key}
          title={section.title}
          icon={section.icon}
        >
          {section.rows.map((row, index) => (
            <WipeBranchRow
              key={row.branch.id}
              row={row}
              checkboxId={`${idPrefix}-${row.branch.id}`}
              isLastRow={index === section.rows.length - 1}
              showBalanceScope={
                row.branch.id === FINANCE_BALANCES_BRANCH &&
                appliedIds.includes(FINANCE_BALANCES_BRANCH)
              }
              balanceScopeLabel={balanceScopeLabel}
              disabled={disabled}
              onToggle={(checked) => onToggleBranch(row.branch.id, checked)}
              onPickInstitution={onPickInstitution}
            />
          ))}
        </SummarySection>
      ))}
    </>
  )
}
