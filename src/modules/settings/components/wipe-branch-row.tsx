"use client"

import { SETTINGS_REGISTRY } from "@/src/modules/settings/constants/settings-metadata"
import type {
  WipeRow,
  WipeRowHeading,
} from "@/src/modules/settings/lib/wipe/wipe-branches"
import { Checkbox } from "@/src/shared/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldMedia,
} from "@/src/shared/components/ui/field"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"
import { ChevronRightIcon, Landmark } from "lucide-react"

const WIPE_ACCENT = SETTINGS_REGISTRY.danger.accent

function WipeBranchHeading({ heading }: { heading: WipeRowHeading }) {
  const HeadingIcon = heading.icon

  return (
    <div className="flex items-center gap-1.5 px-3 pt-3 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
      <HeadingIcon className="size-3.5" aria-hidden />
      {heading.label}
    </div>
  )
}

type WipeBalanceScopeRowProps = {
  balanceScopeLabel: string
  hasDivider: boolean
  disabled: boolean
  onPress: () => void
}

function WipeBalanceScopeRow({
  balanceScopeLabel,
  hasDivider,
  disabled,
  onPress,
}: WipeBalanceScopeRowProps) {
  return (
    <Item
      variant="plain"
      className={cn(
        "min-h-[52px] px-3 py-3",
        hasDivider && "border-b border-border/60",
        disabled && "opacity-50"
      )}
      aria-disabled={disabled || undefined}
      render={<button type="button" onClick={onPress} />}
    >
      <ItemMedia
        className="size-9 rounded-md"
        style={{ backgroundColor: `${WIPE_ACCENT}20` }}
      >
        <Landmark className="size-4.5" style={{ color: WIPE_ACCENT }} />
      </ItemMedia>
      <ItemContent className="gap-0.5">
        <ItemTitle className="text-sm font-normal md:text-base">
          Institución
        </ItemTitle>
      </ItemContent>
      <ItemActions>
        <ItemValue className="max-w-[40vw] truncate text-xs md:max-w-[14rem] md:text-right">
          {balanceScopeLabel}
        </ItemValue>
        <ChevronRightIcon className="size-4.5 text-muted-foreground" />
      </ItemActions>
    </Item>
  )
}

type WipeBranchRowProps = {
  row: WipeRow
  checkboxId: string
  isLastRow: boolean
  showBalanceScope: boolean
  balanceScopeLabel: string
  disabled: boolean
  onToggle: (checked: boolean) => void
  onPickInstitution: () => void
}

export function WipeBranchRow({
  row,
  checkboxId,
  isLastRow,
  showBalanceScope,
  balanceScopeLabel,
  disabled,
  onToggle,
  onPickInstitution,
}: WipeBranchRowProps) {
  const RowIcon = row.icon

  return (
    <div>
      {row.heading ? <WipeBranchHeading heading={row.heading} /> : null}
      <Field
        orientation="horizontal"
        className={cn(
          "min-h-[52px] px-3 py-3",
          !(isLastRow && !showBalanceScope) && "border-b border-border/60",
          disabled && "opacity-50"
        )}
        aria-disabled={disabled || undefined}
      >
        <FieldMedia icon={RowIcon} color={WIPE_ACCENT} />
        <FieldContent className="gap-0.5">
          <div className="flex flex-col gap-0.5 md:flex-row md:items-center md:justify-between md:gap-3">
            <FieldLabel
              htmlFor={checkboxId}
              className="text-sm leading-snug font-normal md:text-base"
            >
              {row.label}
            </FieldLabel>
            <FieldDescription className="max-w-[90%] truncate text-xs md:text-right">
              {row.countLabel}
            </FieldDescription>
          </div>
          <FieldDescription className="text-xs">
            {row.draggedByLabel
              ? `Se vacía junto con ${row.draggedByLabel}.`
              : row.description}
          </FieldDescription>
        </FieldContent>
        <Checkbox
          id={checkboxId}
          checked={row.checked}
          onCheckedChange={(value) => onToggle(value === true)}
          disabled={disabled || row.locked || !row.selectable}
        />
      </Field>
      {showBalanceScope ? (
        <WipeBalanceScopeRow
          balanceScopeLabel={balanceScopeLabel}
          hasDivider={!isLastRow}
          disabled={disabled}
          onPress={onPickInstitution}
        />
      ) : null}
    </div>
  )
}
