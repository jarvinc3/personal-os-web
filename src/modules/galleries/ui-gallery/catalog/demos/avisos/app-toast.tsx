import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
} from "lucide-react"

import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
import { Button } from "@/src/shared/components/ui/button"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const appToastDemos: readonly GalleryDemoItem[] = [
  {
    label: "success, error, info y warning",
    code: `
<div className="flex flex-wrap gap-2">
  <Button
    size="sm"
    onClick={() => appToast.success({ text1: "Movimiento guardado" })}
  >
    <CircleCheckIcon />
    Éxito
  </Button>
  <Button
    size="sm"
    variant="destructive"
    onClick={() =>
      appToast.error({
        text1: "No se pudo guardar",
        text2: "Revisa la conexión.",
      })
    }
  >
    <CircleAlertIcon />
    Error
  </Button>
  <Button
    size="sm"
    variant="outline"
    onClick={() =>
      appToast.info({
        text1: "Sincronización en curso",
        text2: "Te avisamos al terminar.",
      })
    }
  >
    <InfoIcon />
    Info
  </Button>
  <Button
    size="sm"
    variant="secondary"
    onClick={() =>
      appToast.warning({ text1: "Queda poco saldo en la cuenta" })
    }
  >
    <TriangleAlertIcon />
    Aviso
  </Button>
</div>
`,
    node: (
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          onClick={() => appToast.success({ text1: "Movimiento guardado" })}
        >
          <CircleCheckIcon />
          Éxito
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={() =>
            appToast.error({
              text1: "No se pudo guardar",
              text2: "Revisa la conexión.",
            })
          }
        >
          <CircleAlertIcon />
          Error
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            appToast.info({
              text1: "Sincronización en curso",
              text2: "Te avisamos al terminar.",
            })
          }
        >
          <InfoIcon />
          Info
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            appToast.warning({ text1: "Queda poco saldo en la cuenta" })
          }
        >
          <TriangleAlertIcon />
          Aviso
        </Button>
      </div>
    ),
  },
]

export const appToastVariantDemos: GalleryVariantGroupDemos = {
  tipo: [
    {
      label: "success",
      node: (
        <Button
          size="sm"
          onClick={() => appToast.success({ text1: "Movimiento guardado" })}
        >
          <CircleCheckIcon />
          Éxito
        </Button>
      ),
    },
    {
      label: "error",
      node: (
        <Button
          size="sm"
          variant="destructive"
          onClick={() =>
            appToast.error({
              text1: "No se pudo guardar",
              text2: "Revisa la conexión.",
            })
          }
        >
          <CircleAlertIcon />
          Error
        </Button>
      ),
    },
    {
      label: "info",
      node: (
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            appToast.info({
              text1: "Sincronización en curso",
              text2: "Te avisamos al terminar.",
            })
          }
        >
          <InfoIcon />
          Info
        </Button>
      ),
    },
    {
      label: "warning",
      node: (
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            appToast.warning({ text1: "Queda poco saldo en la cuenta" })
          }
        >
          <TriangleAlertIcon />
          Aviso
        </Button>
      ),
    },
  ],
  undo: [
    {
      label: "showUndoToast para una acción reversible",
      node: (
        <Button
          size="sm"
          variant="outline"
          onClick={() => showUndoToast("Cuenta archivada", () => {})}
        >
          <CircleCheckIcon />
          Archivar cuenta
        </Button>
      ),
    },
  ],
}
