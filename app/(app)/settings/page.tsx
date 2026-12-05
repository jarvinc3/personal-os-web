import { SettingsScreen } from "@/src/modules/settings/screens/settings-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"
import { Suspense } from "react"

export default function SettingsRoute() {
  return (
    <Suspense fallback={<LoadingView />}>
      <SettingsScreen />
    </Suspense>
  )
}
