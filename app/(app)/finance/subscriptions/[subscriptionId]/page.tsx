import { Suspense } from "react"

import { SubscriptionDetailScreen } from "@/src/modules/finance/subscriptions/screens/subscription-detail-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"

type FinanceSubscriptionDetailPageProps = {
  params: Promise<{ subscriptionId: string }>
}

export default async function FinanceSubscriptionDetailPage({
  params,
}: FinanceSubscriptionDetailPageProps) {
  const { subscriptionId } = await params
  return (
    <Suspense fallback={<LoadingView />}>
      <SubscriptionDetailScreen subscriptionId={subscriptionId} />
    </Suspense>
  )
}
