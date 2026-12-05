import { FinanceModuleSettingsScreen } from "@/src/modules/finance/settings/screens/finance-module-settings-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"
import { Suspense } from "react"

export default function FinanceSettingsPage() {
  return (
    <Suspense fallback={<LoadingView />}>
      <FinanceModuleSettingsScreen />
    </Suspense>
  )
}
