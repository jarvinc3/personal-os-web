"use client"

import { RecycleBinRow } from "@/src/modules/finance/recycle-bin/components/recycle-bin-row"
import {
  DELETED_TYPE_LABEL,
  deletedRecordDescription,
  deletedRecordIcon,
} from "@/src/modules/finance/recycle-bin/components/recycle-bin-records"
import type { RecycleBinRestoreInput } from "@/src/modules/finance/shared/hooks/accounts/use-recycle-bin"
import type { FinanceDeletedRecord } from "@/src/modules/finance/shared/types/api.types"

type DeletedRecycleBinRowProps = {
  record: FinanceDeletedRecord
  locale: string
  isLast: boolean
  restoreDisabled: boolean
  onRestore: (input: RecycleBinRestoreInput) => void
}

export function DeletedRecycleBinRow({
  record,
  locale,
  isLast,
  restoreDisabled,
  onRestore,
}: DeletedRecycleBinRowProps) {
  return (
    <RecycleBinRow
      name={record.label ?? DELETED_TYPE_LABEL[record.type]}
      logoUrl={record.logoUrl}
      icon={deletedRecordIcon(record.type)}
      description={deletedRecordDescription({ record, locale })}
      isLast={isLast}
      restoreDisabled={restoreDisabled}
      onRestore={() => onRestore({ kind: "deleted", record })}
    />
  )
}
