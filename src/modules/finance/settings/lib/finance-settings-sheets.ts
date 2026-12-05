import {
  ArrowLeftRight,
  Bell,
  CalendarRange,
  HandCoins,
  Repeat,
  ScanEyeIcon,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"

export const FINANCE_SETTINGS_SHEETS = {
  display: {
    title: "Visualización y panel",
    description: "Período del panel y formato de las cantidades.",
    icon: ScanEyeIcon,
  },
  month: {
    title: "Mes financiero",
    description: "Cuándo empieza tu mes financiero.",
    icon: CalendarRange,
  },
  movements: {
    title: "Movimientos",
    description: "Cuenta por defecto y entrada de montos.",
    icon: ArrowLeftRight,
  },
  fixedIncome: {
    title: "Ingreso fijo",
    description: "Ingreso recurrente para el panel.",
    icon: HandCoins,
  },
  subscriptions: {
    title: "Suscripciones",
    description: "Avisos y agrupación de cobros.",
    icon: Repeat,
  },
  notifications: {
    title: "Alertas",
    description: "Qué avisos de Finanzas recibes.",
    icon: Bell,
  },
} as const satisfies Record<
  string,
  { title: string; description: string; icon: LucideIcon }
>

export type FinanceSettingsSheetId = keyof typeof FINANCE_SETTINGS_SHEETS

export const FINANCE_SETTINGS_SHEET_KEYS: Record<
  FinanceSettingsSheetId,
  string
> = {
  display: FINANCE_SHEET_KEYS.financeSettingsDisplay,
  month: FINANCE_SHEET_KEYS.financeSettingsMonth,
  movements: FINANCE_SHEET_KEYS.financeSettingsMovements,
  fixedIncome: FINANCE_SHEET_KEYS.financeSettingsFixedIncome,
  subscriptions: FINANCE_SHEET_KEYS.financeSettingsSubscriptions,
  notifications: FINANCE_SHEET_KEYS.financeSettingsNotifications,
}
