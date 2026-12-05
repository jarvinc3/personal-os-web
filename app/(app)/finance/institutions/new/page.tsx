import { Suspense } from "react"

import { InstitutionCreateScreen } from "@/src/modules/finance/institutions/screens/institution-create-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"

export default function FinanceInstitutionNewPage() {
  return (
    <Suspense fallback={<LoadingView />}>
      <InstitutionCreateScreen />
    </Suspense>
  )
}
