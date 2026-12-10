import type { LucideIcon } from "lucide-react"
import {
  ArrowLeftRightIcon,
  CreditCardIcon,
  HandCoinsIcon,
  ScaleIcon,
  StoreIcon,
  TagsIcon,
  TargetIcon,
  WalletIcon,
} from "lucide-react"

import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type {
  FinanceArchivedType,
  FinanceDeletedRecord,
  FinanceDeletedType,
} from "@/src/modules/finance/shared/types/api.types"

export const ARCHIVED_TYPE_LABEL: Record<FinanceArchivedType, string> = {
  institution: "Institución",
  account: "Cuenta",
  card: "Tarjeta",
  loan: "Préstamo",
}

export const DELETED_TYPE_LABEL: Record<FinanceDeletedType, string> = {
  institution: "Institución",
  account: "Cuenta",
  card: "Tarjeta",
  loan: "Préstamo",
  transaction: "Movimiento",
  category: "Categoría",
  budget: "Presupuesto",
  savingsGoal: "Meta de ahorro",
  receivable: "Cobro",
  reconciliation: "Conciliación",
  merchant: "Comercio",
}

/** Institutions and accounts carry a brand; the rest use a generic icon. */
type BrandedRecordType = "institution" | "account"
type IconArchivedType = Exclude<FinanceArchivedType, BrandedRecordType>
type IconDeletedType = Exclude<FinanceDeletedType, BrandedRecordType>

const BRANDED_RECORD_TYPES: readonly BrandedRecordType[] = [
  "institution",
  "account",
]

const ARCHIVED_TYPE_ICON: Record<IconArchivedType, LucideIcon> = {
  card: CreditCardIcon,
  loan: HandCoinsIcon,
}

const DELETED_TYPE_ICON: Record<IconDeletedType, LucideIcon> = {
  card: CreditCardIcon,
  loan: HandCoinsIcon,
  transaction: ArrowLeftRightIcon,
  category: TagsIcon,
  budget: WalletIcon,
  savingsGoal: TargetIcon,
  receivable: HandCoinsIcon,
  reconciliation: ScaleIcon,
  merchant: StoreIcon,
}

/** A snapshot past this size can take a while to restore; warn before it does. */
export const LARGE_SNAPSHOT_BYTES = 5 * 1024 * 1024

export function isBrandedRecordType(
  type: FinanceArchivedType | FinanceDeletedType
): type is BrandedRecordType {
  return BRANDED_RECORD_TYPES.includes(type as BrandedRecordType)
}

/** Sin icono, la fila cae en el logo de la marca. */
export function archivedRecordIcon(
  type: FinanceArchivedType
): LucideIcon | null {
  if (isBrandedRecordType(type)) {
    return null
  }
  return ARCHIVED_TYPE_ICON[type]
}

export function deletedRecordIcon(type: FinanceDeletedType): LucideIcon | null {
  if (isBrandedRecordType(type)) {
    return null
  }
  return DELETED_TYPE_ICON[type]
}

export function restoreSizeNote(sizeBytes: number): string | null {
  return sizeBytes > LARGE_SNAPSHOT_BYTES
    ? "Muchos datos, restaurar puede tardar"
    : null
}

type DeletedRecordDescriptionInput = {
  record: FinanceDeletedRecord
  locale: string
}

export function deletedRecordDescription({
  record,
  locale,
}: DeletedRecordDescriptionInput): string {
  const parts = [
    DELETED_TYPE_LABEL[record.type],
    formatCalendarDate(record.deletedAt, locale),
  ]
  const note = restoreSizeNote(record.sizeBytes)
  if (note) {
    parts.push(note)
  }
  return parts.join(" · ")
}
