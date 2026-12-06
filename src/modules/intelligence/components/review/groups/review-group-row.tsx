import {
  canBatchReviewGroup,
  countLabel,
  reviewGroupSamples,
  type ReviewGroupSample,
} from "@/src/modules/intelligence/lib/review/review-groups"
import type { AiReviewGroup } from "@/src/modules/intelligence/types/intelligence.types"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"
import { ChevronRightIcon, Layers3, Mail, Tags } from "lucide-react"

type ReviewGroupRowProps = {
  group: AiReviewGroup
  onTag: () => void
  onOpenMessage: (messageId: string) => void
}

export function ReviewGroupRow({
  group,
  onTag,
  onOpenMessage,
}: ReviewGroupRowProps) {
  const canBatch = canBatchReviewGroup(group)
  const samples = reviewGroupSamples(group)

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card/50">
      <div className="flex w-full items-stretch">
        <Item
          variant="plain"
          className="min-w-0 flex-1"
          render={
            canBatch ? <button type="button" onClick={onTag} /> : undefined
          }
        >
          <ItemMedia variant="icon">
            <Layers3 />
          </ItemMedia>
          <ItemContent>
            <ItemTitle className="line-clamp-2 break-words">
              {group.fromAddress}
            </ItemTitle>
            <ItemDescription className="truncate text-xs">
              {countLabel(group.total, "correo", "correos")}
            </ItemDescription>
          </ItemContent>
          {canBatch ? (
            <ItemActions>
              <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
            </ItemActions>
          ) : null}
        </Item>
        <div className="flex shrink-0 items-center pr-2">
          <div className="flex flex-col items-end gap-2">
            <div className="flex flex-wrap justify-end gap-1">
              <Badge variant="secondary">
                {countLabel(group.pending, "pendiente", "pendientes")}
              </Badge>
              {group.pendingHoldout > 0 ? (
                <Badge variant="warning">
                  {countLabel(group.pendingHoldout, "HOLDOUT", "HOLDOUT")}
                </Badge>
              ) : null}
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onTag}
              disabled={!canBatch}
            >
              <Tags data-icon="inline-start" /> Etiquetar
            </Button>
            {canBatch ? null : (
              <span className="text-xs text-muted-foreground">
                Solo HOLDOUT: revisa uno a uno
              </span>
            )}
          </div>
        </div>
      </div>
      {samples.length > 0 ? (
        <ReviewGroupSamples samples={samples} onOpenMessage={onOpenMessage} />
      ) : null}
    </div>
  )
}

function ReviewGroupSamples({
  samples,
  onOpenMessage,
}: {
  samples: ReviewGroupSample[]
  onOpenMessage: (messageId: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-1 border-t border-border/60 px-2 py-1.5">
      {samples.map((sample, index) => {
        const messageId = sample.messageId
        if (!messageId) {
          return (
            <span
              key={`${sample.subject}-${index}`}
              className="truncate px-1.5 py-0.5 text-xs text-muted-foreground"
            >
              {sample.subject || "(sin asunto)"}
            </span>
          )
        }
        return (
          <Button
            key={`${messageId}-${index}`}
            type="button"
            size="xs"
            variant="ghost"
            className="max-w-full justify-start"
            onClick={() => onOpenMessage(messageId)}
          >
            <Mail data-icon="inline-start" />
            <span className="truncate">{sample.subject || "(sin asunto)"}</span>
          </Button>
        )
      })}
    </div>
  )
}
