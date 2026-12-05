import { Suspense } from "react"

import { LoanCreateScreen } from "@/src/modules/finance/loans/screens/loan-create-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"

export default function FinanceLoanNewPage() {
  return (
    <Suspense fallback={<LoadingView />}>
      <LoanCreateScreen />
    </Suspense>
  )
}
