"use client"

import { Card } from "@/src/shared/components/ui/card"
import { ItemGroup } from "@/src/shared/components/ui/item"
import type { ReactNode } from "react"

type SettingsSectionProps = {
  title: string
  description?: string
  divided?: boolean
  footer?: ReactNode
  children: ReactNode
}

export function SettingsSection({
  title,
  description,
  divided = true,
  footer,
  children,
}: SettingsSectionProps) {
  return (
    <section className="flex flex-col gap-2">
      {description ? (
        <div className="flex min-w-0 flex-col gap-0.5 px-1">
          <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {title}
          </h2>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      ) : (
        <h2 className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {title}
        </h2>
      )}
      <Card className="gap-0 bg-card p-1">
        <ItemGroup
          className={divided ? "gap-0 divide-y divide-border/60" : "gap-0"}
        >
          {children}
        </ItemGroup>
        {footer}
      </Card>
    </section>
  )
}
