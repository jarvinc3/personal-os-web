import { Suspense } from "react"

import { ProductProposalsScreen } from "@/src/modules/finance/product-proposals/screens/proposals-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"

export default function FinanceProductsEmailProposalsPage() {
  return (
    <Suspense fallback={<LoadingView />}>
      <ProductProposalsScreen />
    </Suspense>
  )
}
