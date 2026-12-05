import { Suspense } from "react"

import { LoanEditScreen } from "@/src/modules/finance/loans/screens/loan-edit-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"

type FinanceLoanEditPageProps = {
  params: Promise<{ loanId: string }>
}

export default async function FinanceLoanEditPage({
  params,
}: FinanceLoanEditPageProps) {
  const { loanId } = await params
  return (
    <Suspense fallback={<LoadingView />}>
      <LoanEditScreen loanId={loanId} />
    </Suspense>
  )
}
