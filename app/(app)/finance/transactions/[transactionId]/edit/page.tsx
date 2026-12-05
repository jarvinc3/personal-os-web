import { Suspense } from "react"

import { TransactionEditScreen } from "@/src/modules/finance/transactions/screens/transaction-form-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"

type FinanceTransactionEditPageProps = {
  params: Promise<{ transactionId: string }>
}

export default async function FinanceTransactionEditPage({
  params,
}: FinanceTransactionEditPageProps) {
  const { transactionId } = await params
  return (
    <Suspense fallback={<LoadingView />}>
      <TransactionEditScreen transactionId={transactionId} />
    </Suspense>
  )
}
