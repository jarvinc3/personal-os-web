"use client"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { SheetHelpAction } from "@/src/modules/help"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { Button } from "@/src/shared/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { ArrowRightIcon, KeyRound, XIcon } from "lucide-react"

type StatementImportPasswordSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  password: string
  onPasswordChange: (password: string) => void
  isPending: boolean
  canContinue: boolean
  onContinue: () => void
}

export function StatementImportPasswordSheet({
  open,
  onOpenChange,
  password,
  onPasswordChange,
  isPending,
  canContinue,
  onContinue,
}: StatementImportPasswordSheetProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="PDF con clave"
          description="Clave del PDF; no se guarda."
          actions={
            <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.statementPassword} />
          }
        />
        <SheetBody>
          <Field className="gap-0.5">
            <FieldLabel
              htmlFor="statement-pdf-password"
              className="pl-2 text-sm text-muted-foreground"
            >
              Clave del PDF
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <KeyRound className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="statement-pdf-password"
                type="password"
                value={password}
                onChange={(event) => onPasswordChange(event.target.value)}
                autoComplete="off"
              />
            </InputGroup>
            <FieldDescription className="text-xs">
              No la guardamos.
            </FieldDescription>
          </Field>
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </Button>
          <Button
            type="button"
            disabled={isPending || !canContinue}
            onClick={onContinue}
          >
            <ArrowRightIcon className="size-4 shrink-0" />
            Continuar
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
