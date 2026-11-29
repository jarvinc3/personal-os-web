"use client"

import { useAuthGuard } from "@/src/modules/auth"
import {
  FinanceHomeMonthSummary,
  FinanceHomeWeeklySummary,
  QuickEntryBar,
} from "@/src/modules/finance"
import { KeepAwakeHomeSection } from "@/src/modules/keep-awake"
import { useProfile } from "@/src/modules/settings"
import { resolveHomeDisplayName } from "@/src/modules/home/lib/display-name"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"

export function HomeScreen() {
  return <HomeScreenBody />
}

function HomeScreenBody() {
  const { user } = useAuthGuard()
  const { profileQuery } = useProfile()
  const profile = profileQuery.data
  const displayName = resolveHomeDisplayName({
    profileFullName: profile?.fullName,
    userFullName: user?.fullName,
  })

  usePageHeader(
    {
      subtitle: "Hola, bienvenido",
      title: displayName,
    },
    [displayName]
  )

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 p-4 pb-16 md:px-6">
      <FinanceHomeMonthSummary />

      <FinanceHomeWeeklySummary />

      <QuickEntryBar />

      <KeepAwakeHomeSection />
    </div>
  )
}
