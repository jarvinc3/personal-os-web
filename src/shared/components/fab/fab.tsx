import { PlusIcon } from "lucide-react"

import { useAgentChatLauncher } from "@/src/shared/components/agent-chat/agent-chat-launcher"
import { ProgressRing } from "@/src/shared/components/data-display/progress-ring"
import { useRegisterModuleFab } from "@/src/shared/components/fab/module-fab-context"
import { Button } from "@/src/shared/components/ui/button"
import { useHoldProgress } from "@/src/shared/hooks/use-hold-progress"

export function Fab({
  label,
  onClick,
  disabled,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
}) {
  const agentChat = useAgentChatLauncher()
  useRegisterModuleFab({ label, actions: [], mobileVisible: true })
  const longPress = useHoldProgress({
    disabled: !agentChat.available,
    onLongPress: () => {
      if (agentChat.available) {
        agentChat.launch()
      }
    },
  })

  return (
    <Button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={() => {
        if (longPress.consumeSuppressedClick()) {
          return
        }
        onClick()
      }}
      {...longPress.handlers}
      className="fixed right-4 bottom-24 z-50 size-12 touch-none rounded-full shadow-xl select-none cursor-pointer"
    >
      {longPress.progress > 0 ? (
        <ProgressRing
          value={longPress.progress}
          size={48}
          thickness={2}
          arcClassName="stroke-primary-foreground"
          trackClassName="stroke-transparent"
          className="pointer-events-none absolute inset-0"
        />
      ) : null}
      <PlusIcon className="size-5" aria-hidden />
    </Button>
  )
}
