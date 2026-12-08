"use client"

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"
import { ChevronRightIcon, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

const VALUE_CLASS =
  "max-w-[40vw] truncate text-xs md:max-w-[14rem] md:text-right"

type SettingsRowIconProps = {
  accent: string
  icon: LucideIcon
  destructive: boolean
}

function SettingsRowIcon({
  accent,
  icon: Icon,
  destructive,
}: SettingsRowIconProps) {
  return (
    <ItemMedia
      className="size-9 rounded-md"
      style={{ backgroundColor: `${accent}20` }}
    >
      <Icon
        className={cn("size-4.5", destructive && "text-destructive")}
        style={destructive ? undefined : { color: accent }}
      />
    </ItemMedia>
  )
}

type SettingsRowActionsProps = {
  value?: ReactNode
  valueClassName: string
  trailing?: ReactNode
  showChevron: boolean
}

function SettingsRowActions({
  value,
  valueClassName,
  trailing,
  showChevron,
}: SettingsRowActionsProps) {
  if (value === undefined && trailing == null && !showChevron) {
    return null
  }
  return (
    <ItemActions>
      {value === undefined ? null : (
        <ItemValue className={valueClassName}>{value}</ItemValue>
      )}
      {trailing}
      {showChevron ? (
        <ChevronRightIcon className="size-4.5 text-muted-foreground" />
      ) : null}
    </ItemActions>
  )
}

type SettingsRowProps = {
  accent: string
  icon: LucideIcon
  label: string
  description?: string
  value?: ReactNode
  valueClassName?: string
  trailing?: ReactNode
  chevron?: boolean
  onPress?: () => void
  disabled?: boolean
  destructive?: boolean
}

export function SettingsRow({
  accent,
  icon,
  label,
  description,
  value,
  valueClassName = VALUE_CLASS,
  trailing,
  chevron,
  onPress,
  disabled = false,
  destructive = false,
}: SettingsRowProps) {
  const showChevron = chevron ?? Boolean(onPress)

  return (
    <Item
      variant="plain"
      className={cn("min-h-[52px] px-3 py-3", disabled && "opacity-50")}
      aria-disabled={disabled || undefined}
      render={
        onPress ? (
          <button type="button" disabled={disabled} onClick={onPress} />
        ) : undefined
      }
    >
      <SettingsRowIcon accent={accent} icon={icon} destructive={destructive} />
      <ItemContent className="gap-0.5">
        <ItemTitle
          className={cn(
            "text-sm font-normal md:text-base",
            destructive && "text-destructive"
          )}
        >
          {label}
        </ItemTitle>
        {description ? (
          <ItemDescription className="text-xs">{description}</ItemDescription>
        ) : null}
      </ItemContent>
      <SettingsRowActions
        value={value}
        valueClassName={valueClassName}
        trailing={trailing}
        showChevron={showChevron}
      />
    </Item>
  )
}
