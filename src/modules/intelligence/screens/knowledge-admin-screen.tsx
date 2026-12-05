"use client"

import { KnowledgeAdminQueue } from "@/src/modules/intelligence/components/knowledge/knowledge-admin-queue"
import { KnowledgePromoteDialog } from "@/src/modules/intelligence/components/knowledge/knowledge-promote-dialog"
import { KnowledgeRevertDialog } from "@/src/modules/intelligence/components/knowledge/knowledge-revert-dialog"
import { useKnowledgeAdmin } from "@/src/modules/intelligence/hooks/use-knowledge-admin"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { ShieldCheck } from "lucide-react"

export function KnowledgeAdminScreen() {
  usePageHeader({ title: "Cola de conocimiento" })
  const admin = useKnowledgeAdmin()

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4 pb-10 md:px-6">
      <SummarySection title="Conocimiento global" icon={ShieldCheck}>
        <KnowledgeAdminQueue admin={admin} />
      </SummarySection>
      <KnowledgePromoteDialog admin={admin} />
      <KnowledgeRevertDialog admin={admin} />
    </main>
  )
}
