"use client"

import {
  PLANNING_TAB_ITEMS,
  type PlanningTab,
} from "@/src/modules/finance/planning/lib/planning-tabs"
import { TabsList, TabsTrigger } from "@/src/shared/components/ui/tabs"

type PlanningTabsListProps = {
  tab: PlanningTab
}

export function PlanningTabsList({ tab }: PlanningTabsListProps) {
  return (
    <TabsList className="w-full justify-start overflow-x-auto overflow-y-hidden rounded-2xl">
      {PLANNING_TAB_ITEMS.map(({ value, label, icon: Icon, color }) => {
        const isSelected = tab === value
        return (
          <TabsTrigger
            key={value}
            value={value}
            className="gap-1 rounded-full px-1 py-1.5 max-sm:h-auto max-sm:flex-col max-sm:gap-0.5"
          >
            <Icon
              data-icon="inline-start"
              className="size-5 shrink-0"
              style={{ color: isSelected ? undefined : color }}
            />
            <span className="sr-only text-xs leading-tight md:not-sr-only">
              {label}
            </span>
          </TabsTrigger>
        )
      })}
    </TabsList>
  )
}
