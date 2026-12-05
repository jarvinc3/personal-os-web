import { Suspense } from "react"

import { InstitutionEditScreen } from "@/src/modules/finance/institutions/screens/institution-edit-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"

type FinanceInstitutionEditPageProps = {
  params: Promise<{ institutionId: string }>
}

export default async function FinanceInstitutionEditPage({
  params,
}: FinanceInstitutionEditPageProps) {
  const { institutionId } = await params
  return (
    <Suspense fallback={<LoadingView />}>
      <InstitutionEditScreen institutionId={institutionId} />
    </Suspense>
  )
}
