import {
  importReviewMovementLabel,
  importReviewReasonLabel,
  importReviewReceivedLabel,
  importReviewRows,
} from "@/src/modules/finance/imports-review/lib/import-review-view"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { ImportReviewItem } from "@/src/modules/finance/shared/types/entities.types"
import { Card } from "@/src/shared/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import { ChevronRightIcon, CircleAlertIcon, MailOpenIcon } from "lucide-react"
import { Fragment } from "react"

type ImportReviewCardProps = {
  item: ImportReviewItem
  display: FinanceMoneyDisplay
  onPress?: () => void
}

/**
 * Un correo que no se pudo importar: primero el movimiento detectado, después
 * el motivo de la revisión y solo los datos que el candidato trae.
 */
export function ImportReviewCard({
  item,
  display,
  onPress,
}: ImportReviewCardProps) {
  const amount =
    item.candidate.amount !== null && item.candidate.currency ? (
      <Money
        value={item.candidate.amount}
        display={{ ...display, currency: item.candidate.currency }}
      />
    ) : null
  const movement = importReviewMovementLabel(item.candidate.movementClass)
  const rows = importReviewRows(item.candidate, display)
  const received = importReviewReceivedLabel(item.createdAt, display.locale)

  const card = (
    <Card
      className={cn(
        "w-full gap-3 bg-card p-3",
        onPress && "transition-colors duration-150 group-hover:bg-muted/40"
      )}
    >
      <Item variant="plain" className="items-start gap-3 p-0">
        <ItemMedia className="text-muted-foreground">
          <MailOpenIcon className="size-4" aria-hidden />
        </ItemMedia>
        <ItemContent className="min-w-0 gap-0.5">
          <ItemTitle className="w-full text-sm font-semibold">
            {movement ?? "Movimiento del correo"}
          </ItemTitle>
          {amount ? (
            <ItemDescription className="truncate text-xs">
              {amount}
            </ItemDescription>
          ) : null}
        </ItemContent>
        {onPress ? (
          <ItemActions className="self-start">
            <ChevronRightIcon
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden
            />
          </ItemActions>
        ) : null}
      </Item>

      <p className="flex items-start gap-1.5 rounded-xl bg-muted/60 p-2 text-xs">
        <CircleAlertIcon
          className="mt-0.5 size-3.5 shrink-0 text-warning"
          aria-hidden
        />
        <span className="min-w-0 flex-1">
          {importReviewReasonLabel(item.reviewReason)}
        </span>
      </p>

      {rows.length > 0 ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
          {rows.map((row) => (
            <Fragment key={row.label}>
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="min-w-0 truncate text-right">{row.value}</dd>
            </Fragment>
          ))}
        </dl>
      ) : null}

      {received ? (
        <span className="text-xs text-muted-foreground">{received}</span>
      ) : null}
    </Card>
  )

  if (!onPress) {
    return card
  }

  return (
    <button
      type="button"
      onClick={onPress}
      className={cn(
        "group block w-full rounded-2xl text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        PRESSABLE_CLASS
      )}
    >
      {card}
    </button>
  )
}
