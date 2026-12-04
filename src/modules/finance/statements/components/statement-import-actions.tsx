import { Button } from "@/src/shared/components/ui/button"
import { CheckCircleIcon, XIcon } from "lucide-react"

type StatementImportActionsProps = {
  applied: boolean
  applyPending: boolean
  discardPending: boolean
  onApply: () => void
  onDiscard: () => void | Promise<void>
}

/** Apply and discard actions of a reviewed statement. */
export function StatementImportActions({
  applied,
  applyPending,
  discardPending,
  onApply,
  onDiscard,
}: StatementImportActionsProps) {
  if (applied) {
    return null
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        className="w-full"
        disabled={applyPending}
        onClick={() => void onApply()}
      >
        <CheckCircleIcon className="size-4 shrink-0" />
        Aplicar estado de cuenta
      </Button>
      <Button
        variant="ghost"
        className="w-full"
        disabled={discardPending}
        onClick={() => void onDiscard()}
      >
        <XIcon className="size-4 shrink-0" />
        Descartar
      </Button>
    </div>
  )
}
