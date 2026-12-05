import { Suspense } from "react"

import { CardEditScreen } from "@/src/modules/finance/cards/screens/card-edit-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"

type FinanceCardEditPageProps = {
  params: Promise<{ cardId: string }>
}

export default async function FinanceCardEditPage({
  params,
}: FinanceCardEditPageProps) {
  const { cardId } = await params
  return (
    <Suspense fallback={<LoadingView />}>
      <CardEditScreen cardId={cardId} />
    </Suspense>
  )
}
