import { SETTINGS_REGISTRY } from "@/src/modules/settings"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { WheelField } from "@/src/shared/components/forms/wheel-field"
import {
  WheelPicker,
  WheelPickerWrapper,
} from "@/src/shared/components/forms/wheel-picker"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldMedia,
  activeRowStyle,
} from "@/src/shared/components/ui/field"
import { Switch } from "@/src/shared/components/ui/switch"
import { BrainCircuitIcon, GaugeIcon, ShieldCheckIcon } from "lucide-react"

const CONFIDENCE_OPTIONS = Array.from({ length: 101 }, (_, percent) => ({
  value: String(percent),
  label: `${percent} %`,
}))

type ReviewSettingsFieldsProps = {
  thresholdPercent: number
  acceptVerifiedSenders: boolean
  canSave: boolean
  loadFailed: boolean
  onThresholdChange: (percent: number) => void
  onAcceptVerifiedSendersChange: (accepted: boolean) => void
}

export function ReviewSettingsFields({
  thresholdPercent,
  acceptVerifiedSenders,
  canSave,
  loadFailed,
  onThresholdChange,
  onAcceptVerifiedSendersChange,
}: ReviewSettingsFieldsProps) {
  return (
    <SummarySection title="Clasificación del correo" icon={BrainCircuitIcon}>
      <WheelField
        label="Umbral de confianza para revisar"
        valueLabel={`${thresholdPercent} %`}
        icon={GaugeIcon}
      >
        <WheelPickerWrapper className="flex w-full justify-center">
          <div role="group" aria-label="Umbral de confianza en porcentaje">
            <WheelPicker
              value={String(thresholdPercent)}
              onValueChange={(value) => onThresholdChange(Number(value))}
              options={CONFIDENCE_OPTIONS}
              visibleCount={9}
            />
          </div>
        </WheelPickerWrapper>
      </WheelField>
      <Field
        variant="card"
        orientation="horizontal"
        style={activeRowStyle(
          SETTINGS_REGISTRY.ai.accent,
          acceptVerifiedSenders
        )}
      >
        <FieldMedia icon={ShieldCheckIcon} />
        <FieldContent>
          <FieldLabel htmlFor="review-verified-senders">
            Aceptar remitentes verificados
          </FieldLabel>
          <FieldDescription className="text-xs">
            Los remitentes estables podrán pasar sin revisión manual.
          </FieldDescription>
        </FieldContent>
        <Switch
          id="review-verified-senders"
          checked={acceptVerifiedSenders}
          onCheckedChange={onAcceptVerifiedSendersChange}
        />
      </Field>
      <p className="text-xs text-muted-foreground">
        Los correos HOLDOUT conservan el umbral fijo y no se autoaceptan por
        remitente.
      </p>
      {!canSave ? (
        <p role="status" className="text-xs text-muted-foreground">
          {loadFailed
            ? "No se pudieron cargar tus ajustes de revisión."
            : "Cargando tus ajustes de revisión…"}
        </p>
      ) : null}
    </SummarySection>
  )
}
