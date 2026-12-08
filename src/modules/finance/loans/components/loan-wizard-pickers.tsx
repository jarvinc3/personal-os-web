"use client"

import type { UseFormSetValue } from "react-hook-form"

import type { LoanWizardValues } from "@/src/modules/finance/loans/lib/loan-form"
import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { FinanceCurrencyPickerSheet } from "@/src/modules/finance/shared/components/pickers/finance-currency-picker-sheet"
import { InstitutionPickerSheet } from "@/src/modules/finance/shared/components/pickers/institution-picker-sheet"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

export type LoanWizardPicker =
  "none" | "institution" | "account" | "disbursement" | "currency"

type LoanWizardPickersProps = {
  picker: LoanWizardPicker
  closeHandlerFor: (picker: LoanWizardPicker) => (isOpen: boolean) => void
  setValue: UseFormSetValue<LoanWizardValues>
  institutions: FinanceInstitution[]
  accounts: FinanceAccount[]
  values: LoanWizardValues | undefined
  defaultCurrency: string
  currency: string
  display: FinanceMoneyDisplay
}

export function LoanWizardPickers({
  picker,
  closeHandlerFor,
  setValue,
  institutions,
  accounts,
  values,
  defaultCurrency,
  currency,
  display,
}: LoanWizardPickersProps) {
  return (
    <>
      <FinanceCurrencyPickerSheet
        open={picker === "currency"}
        onOpenChange={closeHandlerFor("currency")}
        value={values?.currency ?? defaultCurrency}
        onSelect={(next) =>
          setValue("currency", next, { shouldValidate: true })
        }
      />

      <InstitutionPickerSheet
        open={picker === "institution"}
        onOpenChange={closeHandlerFor("institution")}
        institutions={institutions}
        value={values?.institutionId ?? CATALOG_NONE}
        onSelect={(next) =>
          setValue("institutionId", next, { shouldValidate: true })
        }
      />

      <DestinationPickerSheet
        open={picker === "account"}
        onOpenChange={closeHandlerFor("account")}
        institutions={institutions}
        accounts={accounts}
        cards={[]}
        display={display}
        accountsOnly
        onSelect={(next) =>
          setValue("accountId", splitLedgerTarget(next).accountId ?? "", {
            shouldValidate: true,
          })
        }
      />

      <DestinationPickerSheet
        open={picker === "disbursement"}
        onOpenChange={closeHandlerFor("disbursement")}
        institutions={institutions}
        accounts={accounts.filter((account) => account.currency === currency)}
        cards={[]}
        display={display}
        accountsOnly
        onSelect={(next) =>
          setValue(
            "disbursementAccountId",
            splitLedgerTarget(next).accountId ?? "",
            { shouldValidate: true }
          )
        }
      />
    </>
  )
}
