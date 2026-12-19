"use client"

import type { LucideIcon } from "lucide-react"
import { MailSearchIcon, Trash2Icon } from "lucide-react"
import Link from "next/link"

import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { DrawerFooter } from "@/src/shared/components/ui/drawer"
import { Button, buttonVariants } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { cn } from "@/src/shared/lib/utils"

type ImportReviewPrimaryButton = {
  label: string
  icon: LucideIcon
  disabled: boolean
  onClick: () => void
}

type ImportReviewSheetFooterProps = {
  primary: ImportReviewPrimaryButton | null
  proposalsHref: string | null
  isPending: boolean
  onDiscard: () => void
}

export function ImportReviewSheetFooter({
  primary,
  proposalsHref,
  isPending,
  onDiscard,
}: ImportReviewSheetFooterProps) {
  const PrimaryIcon = primary?.icon ?? null

  return (
    <DrawerFooter className={SHEET_FOOTER_CLASS}>
      <div className="flex w-full items-center gap-2">
        {primary ? (
          <Button
            type="button"
            className="min-w-0 flex-1"
            disabled={isPending || primary.disabled}
            onClick={primary.onClick}
          >
            {isPending ? <Spinner data-icon="inline-start" /> : null}
            {!isPending && PrimaryIcon ? (
              <PrimaryIcon className="size-4 shrink-0" aria-hidden="true" />
            ) : null}
            <span className="truncate">
              {isPending ? "Guardando…" : primary.label}
            </span>
          </Button>
        ) : null}

        {proposalsHref ? (
          <Link
            href={proposalsHref}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "relative min-w-0 flex-1",
              isPending && "pointer-events-none opacity-50"
            )}
          >
            <MailSearchIcon className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Propuestas</span>
            <LinkPendingOverlay />
          </Link>
        ) : null}

        <Button
          type="button"
          variant="destructive"
          className="min-w-0 flex-1"
          disabled={isPending}
          onClick={onDiscard}
        >
          <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Descartar</span>
        </Button>
      </div>
    </DrawerFooter>
  )
}
