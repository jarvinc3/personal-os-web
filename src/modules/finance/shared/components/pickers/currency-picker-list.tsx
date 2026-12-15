"use client"

import type { ReactNode } from "react"

import { CurrencyOptionRow } from "@/src/modules/finance/shared/components/pickers/currency-option-row"
import {
  EMPTY_COMPACT_CLASS_NAME,
  Empty,
  EmptyHeader,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { ItemGroup } from "@/src/shared/components/ui/item"
import { Spinner } from "@/src/shared/components/ui/spinner"

type CurrencyPickerListProps = {
  restricted: boolean
  isPending: boolean
  listedCount: number
  visible: string[]
  current: string
  showNames: boolean
  showQuotes: boolean
  quoteLabelFor: (code: string) => ReactNode
  onChoose: (code: string) => void
}

export function CurrencyPickerList({
  restricted,
  isPending,
  listedCount,
  visible,
  current,
  showNames,
  showQuotes,
  quoteLabelFor,
  onChoose,
}: CurrencyPickerListProps) {
  if (!restricted && isPending && listedCount === 0) {
    return (
      <div className="flex justify-center py-8">
        <Spinner />
      </div>
    )
  }

  if (listedCount === 0) {
    return (
      <Empty className={EMPTY_COMPACT_CLASS_NAME}>
        <EmptyHeader>
          <EmptyTitle>No hay otras monedas</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )
  }

  if (visible.length === 0) {
    return (
      <Empty className={EMPTY_COMPACT_CLASS_NAME}>
        <EmptyHeader>
          <EmptyTitle>Ninguna moneda coincide</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <ItemGroup className="gap-2">
      {visible.map((code) => (
        <CurrencyOptionRow
          key={code}
          code={code}
          selected={code === current}
          showNames={showNames}
          quoteLabel={showQuotes ? quoteLabelFor(code) : null}
          onChoose={onChoose}
        />
      ))}
    </ItemGroup>
  )
}
