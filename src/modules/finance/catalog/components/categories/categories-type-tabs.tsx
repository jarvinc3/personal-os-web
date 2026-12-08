"use client"

import type { ComponentProps } from "react"

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs"

type CategoriesTypeTabsProps = {
  tabsBehavior: ComponentProps<typeof Tabs>
}

export function CategoriesTypeTabs({ tabsBehavior }: CategoriesTypeTabsProps) {
  return (
    <Tabs {...tabsBehavior} className="w-full gap-0">
      <TabsList className="h-auto w-full rounded-2xl p-1" variant="default">
        <TabsTrigger value="EXPENSE" className="rounded-xl px-3 py-2">
          Gastos
        </TabsTrigger>
        <TabsTrigger value="INCOME" className="rounded-xl px-3 py-2">
          Ingresos
        </TabsTrigger>
      </TabsList>
      <TabsContent value="EXPENSE" className="hidden" />
      <TabsContent value="INCOME" className="hidden" />
    </Tabs>
  )
}
