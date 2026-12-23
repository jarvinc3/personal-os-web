"use client"

import type { ReactNode } from "react"

import { HeaderTitle } from "@/src/shared/components/shell/header/header-title"
import { SelectionHeaderTitle } from "@/src/shared/components/shell/header/selection-header-title"

type AppHeaderTitleProps = {
  title: ReactNode
  subtitle?: ReactNode
  selection: { count: number; detail?: string } | null
}

/**
 * Contenido del título del header principal. Mientras hay una selección activa,
 * la cuenta con su icono reemplaza el título de la vista.
 */
export function AppHeaderTitle({
  title,
  subtitle,
  selection,
}: AppHeaderTitleProps) {
  if (selection) {
    return (
      <HeaderTitle
        title={
          <SelectionHeaderTitle
            count={selection.count}
            detail={selection.detail}
          />
        }
      />
    )
  }
  if (subtitle) {
    return <HeaderTitle title={title} subtitle={subtitle} />
  }
  if (typeof title === "string") {
    return <HeaderTitle title={title} />
  }
  return <>{title}</>
}
