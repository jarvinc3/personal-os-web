import { WipeDataSettingsScreen } from "@/src/modules/settings/screens/wipe-data-settings-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"
import { Suspense } from "react"

export default function WipeDataSettingsPage() {
  return (
    <Suspense fallback={<LoadingView />}>
      <WipeDataSettingsScreen />
    </Suspense>
  )
}
