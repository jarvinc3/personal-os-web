"use client"

import type { ReauthPasswordControls } from "@/src/modules/settings/hooks/use-reauth-password"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Button } from "@/src/shared/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { KeyRound, ShieldCheck } from "lucide-react"
import { useId } from "react"

function verifyLabel({
  isVerified,
  isVerifying,
}: Pick<ReauthPasswordControls, "isVerified" | "isVerifying">): string {
  if (isVerified) {
    return "Contraseña verificada"
  }
  if (isVerifying) {
    return "Verificando..."
  }
  return "Verificar"
}

type WipeConfirmPasswordSectionProps = {
  email: string
  pending: boolean
  password: ReauthPasswordControls
}

export function WipeConfirmPasswordSection({
  email,
  pending,
  password,
}: WipeConfirmPasswordSectionProps) {
  const passwordId = useId()

  return (
    <SummarySection title="Confirma tu contraseña" icon={KeyRound}>
      <Field
        data-invalid={password.passwordError ? true : undefined}
        data-disabled={pending || password.isVerifying ? true : undefined}
        className="gap-0.5"
      >
        <FieldLabel
          htmlFor={passwordId}
          className="pl-2 text-sm text-muted-foreground"
        >
          Contraseña
        </FieldLabel>
        <InputGroup className="h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <KeyRound className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            id={passwordId}
            type="password"
            autoComplete="current-password"
            value={password.password}
            onChange={(event) => password.changePassword(event.target.value)}
            disabled={pending || password.isVerifying}
            aria-invalid={password.passwordError ? true : undefined}
          />
        </InputGroup>
        {password.passwordError ? (
          <FieldError>{password.passwordError}</FieldError>
        ) : null}
      </Field>
      <Button
        type="button"
        variant="outline"
        className="h-10 w-full"
        disabled={
          !password.password.trim() ||
          password.isVerified ||
          password.isVerifying ||
          pending
        }
        onClick={() => void password.verifyPassword()}
      >
        {password.isVerifying ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <ShieldCheck data-icon="inline-start" />
        )}
        {verifyLabel(password)}
      </Button>
      {password.isVerified ? (
        <p className="px-1 text-xs text-muted-foreground" role="status">
          Contraseña verificada. Ya puedes vaciar los datos.
        </p>
      ) : null}
      <div className="rounded-xl bg-muted px-4 py-3">
        <p className="text-xs text-muted-foreground">Cuenta</p>
        <p className="mt-1 text-sm text-muted-foreground">{email}</p>
      </div>
    </SummarySection>
  )
}
