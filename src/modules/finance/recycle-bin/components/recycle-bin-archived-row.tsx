"use client"

import { RecycleBinRow } from "@/src/modules/finance/recycle-bin/components/recycle-bin-row"
import {
  ARCHIVED_TYPE_LABEL,
  archivedRecordIcon,
} from "@/src/modules/finance/recycle-bin/components/recycle-bin-records"
import type { RecycleBinRestoreInput } from "@/src/modules/finance/shared/hooks/accounts/use-recycle-bin"
import type { FinanceArchivedRecord } from "@/src/modules/finance/shared/types/api.types"

type ArchivedRecycleBinRowProps = {
  record: FinanceArchivedRecord
  isLast: boolean
  restoreDisabled: boolean
  onRestore: (input: RecycleBinRestoreInput) => void
}

export function ArchivedRecycleBinRow({
  record,
  isLast,
  restoreDisabled,
  onRestore,
}: ArchivedRecycleBinRowProps) {
  return (
    <RecycleBinRow
      name={record.label}
      logoUrl={record.logoUrl}
      icon={archivedRecordIcon(record.type)}
      description={ARCHIVED_TYPE_LABEL[record.type]}
      isLast={isLast}
      restoreDisabled={restoreDisabled}
      onRestore={() => onRestore({ kind: "archived", record })}
    />
  )
}
