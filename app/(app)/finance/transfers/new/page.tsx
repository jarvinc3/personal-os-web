import { Suspense } from "react"

import { TransferCreateScreen } from "@/src/modules/finance/transactions/screens/transfer-create-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"

export default function FinanceTransferNewPage() {
  return (
    <Suspense fallback={<LoadingView />}>
      <TransferCreateScreen />
    </Suspense>
  )
}
