import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { FinanceSubscriptionStatus } from "@/src/modules/finance/shared/types/entities.types"
import {
  BanknoteArrowDownIcon,
  CircleSlashIcon,
  PauseIcon,
  PencilIcon,
  PlayIcon,
} from "lucide-react"

export type SubscriptionDetailOptionId =
  "edit" | "pause" | "resume" | "register-payment" | "cancel"

export type SubscriptionDetailOption = RecordOption & {
  id: SubscriptionDetailOptionId
}

type SubscriptionDetailOptionActions = {
  onEdit: () => void
  onPause: () => void
  onResume: () => void
  onRegisterPayment: () => void
  onCancel: () => void
}

type SubscriptionDetailOptionsInput = {
  status: FinanceSubscriptionStatus
  busy: boolean
  actions: SubscriptionDetailOptionActions
}

function buildStatusOption(
  status: FinanceSubscriptionStatus,
  busy: boolean,
  actions: SubscriptionDetailOptionActions
): SubscriptionDetailOption {
  if (status === "ACTIVE") {
    return {
      id: "pause",
      title: "Pausar",
      icon: PauseIcon,
      quickAction: true,
      disabled: busy,
      onPress: actions.onPause,
    }
  }

  return {
    id: "resume",
    title: status === "PAUSED" ? "Reanudar" : "Reactivar",
    icon: PlayIcon,
    quickAction: true,
    disabled: busy,
    onPress: actions.onResume,
  }
}

export function buildSubscriptionDetailOptions({
  status,
  busy,
  actions,
}: SubscriptionDetailOptionsInput): SubscriptionDetailOption[] {
  const options: SubscriptionDetailOption[] = [
    {
      id: "edit",
      title: "Editar suscripción",
      icon: PencilIcon,
      onPress: actions.onEdit,
    },
    buildStatusOption(status, busy, actions),
    {
      id: "register-payment",
      title: "Registrar pago",
      icon: BanknoteArrowDownIcon,
      disabled: status === "CANCELLED",
      onPress: actions.onRegisterPayment,
    },
  ]

  if (status === "CANCELLED") {
    return options
  }

  return [
    ...options,
    {
      id: "cancel",
      title: "Cancelar suscripción",
      icon: CircleSlashIcon,
      destructive: true,
      quickAction: true,
      disabled: busy,
      onPress: actions.onCancel,
    },
  ]
}
