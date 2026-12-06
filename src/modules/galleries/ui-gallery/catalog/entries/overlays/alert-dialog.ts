import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const alertDialogDoc: GalleryComponentMeta = {
  id: "alert-dialog",
  name: "AlertDialog",
  category: "overlays",
  kind: "ui",
  description: "Diálogo modal de confirmación con acción y cancelar, sin ruta.",
  whenToUse:
    "Toda confirmación de una acción destructiva o difícil de deshacer: título en pregunta, consecuencia, icono y pending.",
  whenNotToUse:
    "Navegación, abrir una hoja o un alta reversible. Una edición: una hoja con Drawer.",
  importPath: "@/src/shared/components/ui/alert-dialog",
  snippet: `import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/src/shared/components/ui/alert-dialog"

<AlertDialog open={open} onOpenChange={setOpen}>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogMedia className="bg-destructive/10 text-destructive">
        <Trash2Icon />
      </AlertDialogMedia>
      <AlertDialogTitle>¿Eliminar el movimiento?</AlertDialogTitle>
      <AlertDialogDescription>
        Se quitará de la lista y del saldo de la cuenta. No se puede deshacer.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel disabled={pending}>
        <XIcon className="size-4 shrink-0" aria-hidden="true" />
        Cancelar
      </AlertDialogCancel>
      <AlertDialogAction
        variant="destructive"
        disabled={pending}
        onClick={onConfirm}
      >
        {pending ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
        )}
        {pending ? "Eliminando..." : "Eliminar"}
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`,
  subcomponents: [
    "AlertDialogTrigger",
    "AlertDialogContent",
    "AlertDialogHeader",
    "AlertDialogMedia",
    "AlertDialogTitle",
    "AlertDialogDescription",
    "AlertDialogFooter",
    "AlertDialogAction",
    "AlertDialogCancel",
  ],
  anatomy: [
    {
      name: "AlertDialog",
      children: [
        { name: "AlertDialogTrigger" },
        {
          name: "AlertDialogContent",
          children: [
            { name: "AlertDialogHeader" },
            { name: "AlertDialogFooter" },
          ],
        },
      ],
    },
  ],
  variants: [
    { name: "size (Content)", values: "default, sm" },
    { name: "variant (Action)", values: "default, destructive, outline" },
    { name: "states", values: "normal, pending" },
  ],
  props: [
    {
      name: "open / onOpenChange",
      type: "boolean / (open: boolean) => void",
      description:
        "Estado del diálogo; Esc y Cancelar cierran, un clic fuera no. Con pending, el cambio se ignora.",
    },
    {
      name: "AlertDialogMedia",
      type: "ReactNode",
      description:
        "Icono grande del encabezado; en una acción destructiva lleva bg-destructive/10 y text-destructive.",
    },
    {
      name: "pending",
      type: "boolean",
      description:
        "Deshabilita Cancelar y la acción, y cambia el icono de la acción por Spinner.",
    },
  ],
}
