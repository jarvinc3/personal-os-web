import { MonthPicker } from "@/src/shared/components/forms/month-picker"

import type { GalleryVariantGroupDemos } from "@/src/modules/galleries/ui-gallery/catalog/types"

function dotItems(day: Date) {
  if (day.getDate() !== 14 && day.getDate() !== 15 && day.getDate() !== 21) {
    return []
  }
  if (day.getDate() === 14) {
    return [
      { id: "uno", label: "Uno", color: "#0f766e" },
      { id: "dos", label: "Dos", color: "#b45309" },
      { id: "tres", label: "Tres", color: "#7c3aed" },
    ]
  }
  return [{ id: "uno", label: "Uno", color: "#0f766e" }]
}

function avatarItems(day: Date) {
  if (day.getDate() !== 14) {
    return []
  }
  return [
    { id: "ana", label: "Ana Pérez", color: "#0f766e" },
    { id: "luis", label: "Luis Gómez", color: "#b45309" },
    { id: "maria", label: "María Ruiz", color: "#7c3aed" },
  ]
}

function demoDate() {
  return new Date(2026, 9, 14)
}

export const monthPickerVariantDemos: GalleryVariantGroupDemos = {
  variant: [
    {
      label: "default",
      node: (
        <MonthPicker
          className="w-full max-w-xs"
          value={demoDate()}
          onChange={() => {}}
        />
      ),
    },
    {
      label: "week",
      node: (
        <MonthPicker
          className="w-full max-w-xs"
          value={demoDate()}
          onChange={() => {}}
          variant="week"
        />
      ),
    },
    {
      label: "month",
      node: (
        <MonthPicker
          className="w-full max-w-xs"
          value={demoDate()}
          onChange={() => {}}
          variant="month"
        />
      ),
    },
  ],
  align: [
    {
      label: "start",
      node: (
        <MonthPicker
          className="w-full max-w-xs"
          value={demoDate()}
          onChange={() => {}}
          variant="month"
          align="start"
        />
      ),
    },
    {
      label: "center",
      node: (
        <MonthPicker
          className="w-full max-w-xs"
          value={demoDate()}
          onChange={() => {}}
          variant="month"
          align="center"
        />
      ),
    },
  ],
  dayStyle: [
    {
      label: "filled",
      node: (
        <MonthPicker
          className="w-full max-w-xs"
          value={demoDate()}
          onChange={() => {}}
          variant="month"
          dayStyle="filled"
        />
      ),
    },
    {
      label: "outline",
      node: (
        <MonthPicker
          className="w-full max-w-xs"
          value={demoDate()}
          onChange={() => {}}
          variant="month"
          dayStyle="outline"
        />
      ),
    },
    {
      label: "ghost",
      node: (
        <MonthPicker
          className="w-full max-w-xs"
          value={demoDate()}
          onChange={() => {}}
          variant="month"
          dayStyle="ghost"
        />
      ),
    },
  ],
  indicator: [
    {
      label: "dots",
      node: (
        <MonthPicker
          className="w-full max-w-xs"
          value={demoDate()}
          onChange={() => {}}
          variant="month"
          getDayItems={dotItems}
          indicator="dots"
        />
      ),
    },
    {
      label: "avatars",
      node: (
        <MonthPicker
          className="w-full max-w-xs"
          value={demoDate()}
          onChange={() => {}}
          variant="month"
          getDayItems={avatarItems}
          indicator="avatars"
        />
      ),
    },
    {
      label: "renderDayContent",
      node: (
        <MonthPicker
          className="w-full max-w-xs"
          value={demoDate()}
          onChange={() => {}}
          variant="month"
          renderDayContent={(day) =>
            day.getDate() === 14 ? (
              <span className="rounded-full bg-info/20 px-1 text-[8px] leading-4 font-semibold text-info">
                2
              </span>
            ) : null
          }
        />
      ),
    },
  ],
  showMonthArrows: [
    {
      label: "true",
      node: (
        <MonthPicker
          className="w-full max-w-xs"
          value={demoDate()}
          onChange={() => {}}
          variant="week"
          showMonthArrows
        />
      ),
    },
    {
      label: "false",
      node: (
        <MonthPicker
          className="w-full max-w-xs"
          value={demoDate()}
          onChange={() => {}}
          variant="week"
          showMonthArrows={false}
        />
      ),
    },
  ],
}
