"use client"

import { HelpRichText } from "@/src/modules/help/components/help-rich-text"
import type { HelpFaqGroup } from "@/src/modules/help/types/help.types"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/src/shared/components/ui/accordion"

type HelpFaqListProps = {
  group: HelpFaqGroup
}

export function HelpFaqList({ group }: HelpFaqListProps) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {group.title}
      </h2>
      <Accordion multiple className="bg-card">
        {group.questions.map((question) => (
          <AccordionItem
            key={question.id}
            value={question.id}
            className="data-open:bg-card"
          >
            <AccordionTrigger className="min-h-[52px] items-center">
              <span className="min-w-0 flex-1">{question.question}</span>
            </AccordionTrigger>
            <AccordionContent>
              <p className="text-muted-foreground">
                <HelpRichText text={question.answer} />
              </p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
