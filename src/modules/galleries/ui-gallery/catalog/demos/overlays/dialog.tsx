import { PencilIcon, SaveIcon } from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import { Button } from "@/src/shared/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/shared/components/ui/dialog"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

function DialogExample({
  showCloseButton = true,
}: {
  showCloseButton?: boolean
}) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        <PencilIcon />
        Renombrar
      </DialogTrigger>
      <DialogContent showCloseButton={showCloseButton}>
        <DialogHeader>
          <DialogTitle>Renombrar etiqueta</DialogTitle>
          <DialogDescription>
            El nombre cambia en todas partes.
          </DialogDescription>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Un formulario corto puede vivir aquí.
        </p>
        <DialogFooter>
          <Button>
            <SaveIcon />
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export const dialogDemos: readonly GalleryDemoItem[] = [
  {
    label: "Diálogo con formulario",
    code: `
<Dialog>
  <DialogTrigger render={<Button variant="outline" />}>
    <PencilIcon />
    Renombrar
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Renombrar etiqueta</DialogTitle>
      <DialogDescription>
        El nombre cambia en todas partes.
      </DialogDescription>
    </DialogHeader>
    <p className="text-sm text-muted-foreground">
      Un formulario corto puede vivir aquí; una edición larga va en una
      hoja por ruta.
    </p>
    <DialogFooter showCloseButton>
      <Button onClick={() => simulatedTap("Guardar")}>
        <SaveIcon />
        Guardar
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
`,
    node: (
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          <PencilIcon />
          Renombrar
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renombrar etiqueta</DialogTitle>
            <DialogDescription>
              El nombre cambia en todas partes.
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Un formulario corto puede vivir aquí; una edición larga va en una
            hoja por ruta.
          </p>
          <DialogFooter showCloseButton>
            <Button onClick={() => simulatedTap("Guardar")}>
              <SaveIcon />
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ),
  },
]

export const dialogVariantDemos: GalleryVariantGroupDemos = {
  showCloseButton: [
    { label: "true", node: <DialogExample /> },
    { label: "false", node: <DialogExample showCloseButton={false} /> },
  ],
}
