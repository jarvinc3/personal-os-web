"use client"

import { AiEvidenceSection } from "@/src/modules/intelligence/components/ai-evidence-section"
import { IntelligenceMessagesTab } from "@/src/modules/intelligence/components/intelligence-messages-tab"
import { ReviewSection } from "@/src/modules/intelligence/components/review-section"
import type { IntelligenceMessagesState } from "@/src/modules/intelligence/hooks/use-intelligence-messages"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs"
import { useTabsBehavior } from "@/src/shared/hooks/use-tabs-behavior"
import { CheckCircle2, Clock3, Mail } from "lucide-react"

type IntelligenceTabsProps = {
  connected: boolean
  messages: IntelligenceMessagesState
  formatLocale: string
  onOpenMessage: (messageId: string) => void
}

/** Messages, review and analysis tabs of the connected mailbox. */
export function IntelligenceTabs({
  connected,
  messages,
  formatLocale,
  onOpenMessage,
}: IntelligenceTabsProps) {
  const tabsBehavior = useTabsBehavior({
    defaultValue: "messages",
    persistKey: "intelligence-view",
  })

  if (!connected) {
    return null
  }

  return (
    <Tabs {...tabsBehavior} className="flex flex-col gap-3">
      <TabsList className="w-full rounded-2xl bg-muted">
        <TabsTrigger value="messages" className="rounded-2xl py-3">
          <Mail aria-hidden="true" /> Correos
        </TabsTrigger>
        <TabsTrigger value="review" className="rounded-2xl py-3">
          <CheckCircle2 aria-hidden="true" /> Revisión
        </TabsTrigger>
        <TabsTrigger value="runs" className="rounded-2xl py-3">
          <Clock3 aria-hidden="true" /> Análisis
        </TabsTrigger>
      </TabsList>

      <TabsContent value="messages" className="flex flex-col gap-3">
        <IntelligenceMessagesTab
          messages={messages}
          formatLocale={formatLocale}
          onOpenMessage={onOpenMessage}
        />
      </TabsContent>

      <TabsContent value="review" className="flex flex-col gap-3">
        <ReviewSection enabled={connected} onOpenMessage={onOpenMessage} />
      </TabsContent>

      <TabsContent value="runs" className="flex flex-col gap-3">
        <AiEvidenceSection
          enabled={connected}
          view="runs"
          onOpenMessage={onOpenMessage}
        />
      </TabsContent>
    </Tabs>
  )
}
