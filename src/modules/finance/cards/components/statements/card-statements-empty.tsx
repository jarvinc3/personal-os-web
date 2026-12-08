"use client"

import { CalendarIcon, PlusIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"

type CardStatementsEmptyProps = {
  title: string
  description: string
  createLabel: string
  onCreate: () => void
}

export function CardStatementsEmpty({
  title,
  description,
  createLabel,
  onCreate,
}: CardStatementsEmptyProps) {
  return (
    <Empty className="py-10">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CalendarIcon />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={onCreate}>
          <PlusIcon />
          {createLabel}
        </Button>
      </EmptyContent>
    </Empty>
  )
}
