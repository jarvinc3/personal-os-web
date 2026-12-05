import { GitBranchIcon, MailIcon } from "lucide-react"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import Link from "next/link"
import { cn } from "@/src/shared/lib/utils"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  sourceEmailDetailHref,
  transactionSignalTrace,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-signal-trace"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"

export function TransactionSignalTrace({
  transaction,
}: {
  transaction: FinanceTransaction
}) {
  const trace = transactionSignalTrace(transaction.aiMetadata)

  if (!trace.signalId) {
    return null
  }

  return (
    <SummarySection title="Trazabilidad" icon={GitBranchIcon} collapsible>
      <Item
        variant="plain"
        className={cn(
          !!trace.sourceEmailMessageId && "border-b border-border/60"
        )}
      >
        <ItemMedia variant="icon">
          <GitBranchIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle className="line-clamp-2 break-words">
            {"Señal de correo"}
          </ItemTitle>
        </ItemContent>
        <ItemActions>
          <ItemValue className="max-w-[50vw] truncate text-xs md:max-w-[18rem] md:text-right">
            {`ID ${trace.signalId}`}
          </ItemValue>
        </ItemActions>
      </Item>
      {trace.sourceEmailMessageId ? (
        <Item
          variant="default"
          render={
            <Link
              href={sourceEmailDetailHref(
                trace.sourceEmailMessageId,
                transaction.id
              )}
            />
          }
        >
          <ItemMedia variant="icon">
            <MailIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{"Correo de origen"}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <ItemValue className="max-w-[40vw] truncate text-xs md:max-w-[14rem] md:text-right">
              {trace.sourceEmailMessageId}
            </ItemValue>
            <span className="text-sm font-semibold tabular-nums">
              {"Ver correo"}
            </span>
            <LinkPendingOverlay />
          </ItemActions>
        </Item>
      ) : (
        <Item variant="plain">
          <ItemMedia variant="icon">
            <MailIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{"Correo de origen"}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <span className="text-sm font-semibold tabular-nums">
              {"No disponible"}
            </span>
          </ItemActions>
        </Item>
      )}
    </SummarySection>
  )
}
