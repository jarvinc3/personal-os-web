import { CheckIcon } from "lucide-react"

export function SubscriptionCardSelectedMark() {
  return (
    <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
      <CheckIcon className="size-3.5" aria-hidden />
    </span>
  )
}
