import Link from "next/link"
import { GitBranchIcon, MailIcon } from "lucide-react"

import { DetailField } from "@/src/modules/finance/transactions/components/transaction-detail/detail-field"
import {
  sourceEmailDetailHref,
  transactionSignalTrace,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-signal-trace"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"

const TRACE_NOT_AVAILABLE = "No disponible"

export function TransactionSignalTrace({
  transaction,
}: {
  transaction: FinanceTransaction
}) {
  const trace = transactionSignalTrace(transaction.aiMetadata)

  if (!trace.signalId && !trace.sourceEmailMessageId) {
    return null
  }

  return (
    <SummarySection title="Trazabilidad" icon={GitBranchIcon}>
      <div className="flex flex-col gap-3 p-1">
        <DetailField label="Señal del correo">
          <Item variant="default" className="px-3 py-2">
            <ItemMedia variant="icon">
              <GitBranchIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle className="line-clamp-2 text-sm font-medium break-words">
                {trace.signalId ? `ID ${trace.signalId}` : TRACE_NOT_AVAILABLE}
              </ItemTitle>
            </ItemContent>
          </Item>
        </DetailField>

        <DetailField label="Correo de origen">
          {trace.sourceEmailMessageId ? (
            <Item
              variant="default"
              className="px-3 py-2"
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
                <ItemTitle className="line-clamp-1 text-xs break-all">
                  {trace.sourceEmailMessageId}
                </ItemTitle>
              </ItemContent>
              <ItemActions>
                <span className="text-sm font-semibold">Ver correo</span>
                <LinkPendingOverlay />
              </ItemActions>
            </Item>
          ) : (
            <Item variant="default" className="px-3 py-2">
              <ItemMedia variant="icon">
                <MailIcon />
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="text-sm font-medium">
                  {TRACE_NOT_AVAILABLE}
                </ItemTitle>
              </ItemContent>
            </Item>
          )}
        </DetailField>
      </div>
    </SummarySection>
  )
}
