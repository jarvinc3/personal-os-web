"use client"

import type { ComponentProps, ReactNode } from "react"

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs"

type CategoriesTypeTabsProps = {
  tabsBehavior: ComponentProps<typeof Tabs>
  children: ReactNode
}

export function CategoriesTypeTabs({
  tabsBehavior,
  children,
}: CategoriesTypeTabsProps) {
  return (
    <Tabs {...tabsBehavior} className="min-h-0 w-full flex-1 gap-3">
      <TabsList className="h-auto w-full rounded-2xl p-1" variant="default">
        <TabsTrigger value="EXPENSE" className="rounded-xl px-3 py-2">
          Gastos
        </TabsTrigger>
        <TabsTrigger value="INCOME" className="rounded-xl px-3 py-2">
          Ingresos
        </TabsTrigger>
      </TabsList>
      <TabsContent value="EXPENSE" className="flex min-h-0 flex-1 flex-col">
        {tabsBehavior.value === "EXPENSE" ? children : null}
      </TabsContent>
      <TabsContent value="INCOME" className="flex min-h-0 flex-1 flex-col">
        {tabsBehavior.value === "INCOME" ? children : null}
      </TabsContent>
    </Tabs>
  )
}
