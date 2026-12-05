import { Suspense } from "react"

import { TransactionsScreen } from "@/src/modules/finance/transactions/screens/transactions-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"

export default function FinanceTransactionsPage() {
  return (
    <Suspense fallback={<LoadingView />}>
      <TransactionsScreen />
    </Suspense>
  )
}
