import {
  CircleAlertIcon,
  InfoIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"

import {
  ALERT_SOFT_TONE_CLASS_NAME,
  ALERT_TONE_CLASS_NAME,
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const alertDemos: readonly GalleryDemoItem[] = [
  {
    label: "default, warning, info, destructive y con acción",
    code: `
<div className="flex w-full flex-col gap-3">
  <Alert>
    <InfoIcon />
    <AlertTitle>Dato informativo</AlertTitle>
    <AlertDescription>
      Los importes se muestran en la moneda de la cuenta.
    </AlertDescription>
  </Alert>
  <Alert className={ALERT_TONE_CLASS_NAME.warning}>
    <TriangleAlertIcon />
    <AlertTitle>Presupuesto cerca del límite</AlertTitle>
    <AlertDescription>
      Te queda el 12 % del monto del mes.
    </AlertDescription>
  </Alert>
  <Alert className={ALERT_TONE_CLASS_NAME.info}>
    <InfoIcon />
    <AlertTitle>Importación en curso</AlertTitle>
    <AlertDescription>
      Los movimientos aparecen al terminar la revisión.
    </AlertDescription>
  </Alert>
  <Alert variant="destructive">
    <CircleAlertIcon />
    <AlertTitle>No se pudo guardar</AlertTitle>
    <AlertDescription>
      Revisa la conexión y vuelve a intentarlo.
    </AlertDescription>
    <AlertAction>
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label="Descartar aviso"
        onClick={() => appToast.info({ text1: "Aviso descartado" })}
      >
        <XIcon />
      </Button>
    </AlertAction>
  </Alert>
</div>
`,
    node: (
      <div className="flex w-full flex-col gap-3">
        <Alert>
          <InfoIcon />
          <AlertTitle>Dato informativo</AlertTitle>
          <AlertDescription>
            Los importes se muestran en la moneda de la cuenta.
          </AlertDescription>
        </Alert>
        <Alert className={ALERT_TONE_CLASS_NAME.warning}>
          <TriangleAlertIcon />
          <AlertTitle>Presupuesto cerca del límite</AlertTitle>
          <AlertDescription>
            Te queda el 12 % del monto del mes.
          </AlertDescription>
        </Alert>
        <Alert className={ALERT_TONE_CLASS_NAME.info}>
          <InfoIcon />
          <AlertTitle>Importación en curso</AlertTitle>
          <AlertDescription>
            Los movimientos aparecen al terminar la revisión.
          </AlertDescription>
        </Alert>
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>No se pudo guardar</AlertTitle>
          <AlertDescription>
            Revisa la conexión y vuelve a intentarlo.
          </AlertDescription>
          <AlertAction>
            <Button
              size="icon-xs"
              variant="ghost"
              aria-label="Descartar aviso"
              onClick={() => appToast.info({ text1: "Aviso descartado" })}
            >
              <XIcon />
            </Button>
          </AlertAction>
        </Alert>
      </div>
    ),
  },
]

export const alertVariantDemos: GalleryVariantGroupDemos = {
  variant: [
    {
      label: "default",
      node: (
        <Alert>
          <InfoIcon />
          <AlertTitle>Dato informativo</AlertTitle>
          <AlertDescription>
            Los importes se muestran en la moneda de la cuenta.
          </AlertDescription>
        </Alert>
      ),
    },
    {
      label: "destructive",
      node: (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>No se pudo guardar</AlertTitle>
          <AlertDescription>
            Revisa la conexión y vuelve a intentarlo.
          </AlertDescription>
        </Alert>
      ),
    },
  ],
  tono: [
    {
      label: "warning",
      node: (
        <Alert className={ALERT_TONE_CLASS_NAME.warning}>
          <TriangleAlertIcon />
          <AlertTitle>Presupuesto cerca del límite</AlertTitle>
          <AlertDescription>Te queda el 12 % del monto.</AlertDescription>
        </Alert>
      ),
    },
    {
      label: "info",
      node: (
        <Alert className={ALERT_TONE_CLASS_NAME.info}>
          <InfoIcon />
          <AlertTitle>Importación en curso</AlertTitle>
          <AlertDescription>
            Los movimientos aparecen al terminar.
          </AlertDescription>
        </Alert>
      ),
    },
  ],
  lavado: [
    {
      label: "warning",
      node: (
        <Alert className={ALERT_SOFT_TONE_CLASS_NAME.warning}>
          <TriangleAlertIcon />
          <AlertTitle>Descuadre de saldo</AlertTitle>
          <AlertDescription>
            El saldo del banco no coincide con el de la app.
          </AlertDescription>
        </Alert>
      ),
    },
    {
      label: "destructive",
      node: (
        <Alert className={ALERT_SOFT_TONE_CLASS_NAME.destructive}>
          <CircleAlertIcon />
          <AlertTitle>Cargo rechazado</AlertTitle>
          <AlertDescription>
            La tarjeta rechazó el último cobro de la suscripción.
          </AlertDescription>
        </Alert>
      ),
    },
  ],
}
