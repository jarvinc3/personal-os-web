"use client"

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs"

export type PickerKindTabOption<T extends string> = {
  value: T
  label: string
}

type PickerKindTabsProps<T extends string> = {
  value: T
  options: readonly PickerKindTabOption<T>[]
  ariaLabel: string
  onChange: (value: T) => void
}

/** Tabs de tipo dentro de un picker; el tipo activo filtra la lista. */
export function PickerKindTabs<T extends string>({
  value,
  options,
  ariaLabel,
  onChange,
}: PickerKindTabsProps<T>) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        const option = options.find((item) => item.value === next)
        if (option) {
          onChange(option.value)
        }
      }}
      className="w-full gap-0"
    >
      <TabsList
        aria-label={ariaLabel}
        className="h-auto w-full rounded-2xl p-1"
        variant="default"
      >
        {options.map((option) => (
          <TabsTrigger
            key={option.value}
            value={option.value}
            className="rounded-xl px-3 py-2"
          >
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {options.map((option) => (
        <TabsContent
          key={option.value}
          value={option.value}
          className="hidden"
        />
      ))}
    </Tabs>
  )
}
