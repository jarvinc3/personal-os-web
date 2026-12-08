"use client"

import { useState } from "react"

import type { FinanceReceivableShare } from "@/src/modules/finance/receivables/lib/receivable-share"
import { useRevokeReceivableShare } from "@/src/modules/finance/shared/hooks/planning/use-receivable-shares"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type ReceivableShareLinkInput = {
  share: FinanceReceivableShare | null
  onRevoked: (share: FinanceReceivableShare) => void
}

export function useReceivableShareLink({
  share,
  onRevoked,
}: ReceivableShareLinkInput) {
  const revokeShare = useRevokeReceivableShare()
  const [confirmRevoke, setConfirmRevoke] = useState(false)

  async function copy(): Promise<void> {
    if (!share) {
      return
    }
    try {
      await navigator.clipboard.writeText(share.url)
      appToast.success({ text1: "Link copiado" })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function revoke(): Promise<void> {
    if (!share) {
      return
    }
    try {
      const revoked = await revokeShare.mutateAsync(share.id)
      onRevoked({ ...revoked, isActive: false })
      setConfirmRevoke(false)
      appToast.success({ text1: "Link revocado" })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return {
    copy,
    revoke,
    isRevoking: revokeShare.isPending,
    confirmRevoke,
    askRevoke: () => setConfirmRevoke(true),
    cancelRevoke: () => setConfirmRevoke(false),
  }
}
