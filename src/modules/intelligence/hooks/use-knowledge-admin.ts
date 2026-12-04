"use client"

import { ApiError } from "@/src/config/api-client"
import { useIntelligenceRole } from "@/src/modules/intelligence/hooks/use-intelligence"
import {
  useKnowledgeAdminQueue,
  usePromoteKnowledge,
  useRevertKnowledge,
} from "@/src/modules/intelligence/hooks/use-knowledge"
import { groupKnowledgeByState } from "@/src/modules/intelligence/knowledge"
import { resolveKnowledgeAdminStatus } from "@/src/modules/intelligence/lib/knowledge-admin-status"
import type { KnowledgeItem } from "@/src/modules/intelligence/types/knowledge.types"
import { useState } from "react"

/** Role check, knowledge queue and its promote or revert confirmations. */
export function useKnowledgeAdmin() {
  const roleQuery = useIntelligenceRole()
  const isAdmin = roleQuery.data === "ADMIN"
  const queueQuery = useKnowledgeAdminQueue(isAdmin)
  const [reverting, setReverting] = useState<KnowledgeItem | null>(null)
  const [promoting, setPromoting] = useState<KnowledgeItem | null>(null)
  const promoteMutation = usePromoteKnowledge()
  const revertMutation = useRevertKnowledge()
  const groups = groupKnowledgeByState(queueQuery.data ?? [])
  const queueForbidden =
    queueQuery.isError &&
    queueQuery.error instanceof ApiError &&
    queueQuery.error.status === 403
  const status = resolveKnowledgeAdminStatus({
    rolePending: roleQuery.isPending,
    roleSuccess: roleQuery.isSuccess,
    roleError: roleQuery.isError,
    isAdmin,
    queuePending: queueQuery.isPending,
    queueError: queueQuery.isError,
    queueForbidden,
    groupCount: groups.length,
  })

  function retry() {
    void roleQuery.refetch()
    if (isAdmin) {
      void queueQuery.refetch()
    }
  }

  function closePromote(open: boolean) {
    if (!open && !promoteMutation.isPending) {
      setPromoting(null)
    }
  }

  function closeRevert(open: boolean) {
    if (!open && !revertMutation.isPending) {
      setReverting(null)
    }
  }

  function confirmPromote() {
    if (!promoting) {
      return
    }
    promoteMutation.mutate(promoting.id, {
      onSuccess: () => setPromoting(null),
    })
  }

  function confirmRevert() {
    if (!reverting) {
      return
    }
    revertMutation.mutate(reverting.id, {
      onSuccess: () => setReverting(null),
    })
  }

  return {
    status,
    groups,
    promoting,
    reverting,
    promotePending: promoteMutation.isPending,
    revertPending: revertMutation.isPending,
    retrying: roleQuery.isFetching || queueQuery.isFetching,
    retry,
    openPromote: setPromoting,
    openRevert: setReverting,
    closePromote,
    closeRevert,
    confirmPromote,
    confirmRevert,
  }
}

export type KnowledgeAdminState = ReturnType<typeof useKnowledgeAdmin>
