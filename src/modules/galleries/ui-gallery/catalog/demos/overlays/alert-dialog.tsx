import { Trash2Icon, XIcon } from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/src/shared/components/ui/alert-dialog"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

function ConfirmCompositionExample({ pending = false }: { pending?: boolean }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        <Trash2Icon />
        Abrir confirmación
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Trash2Icon />
          </AlertDialogMedia>
          <AlertDialogTitle>¿Eliminar el movimiento?</AlertDialogTitle>
          <AlertDialogDescription>
            Se quitará de la lista y del saldo de la cuenta. No se puede
            deshacer.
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
            onClick={() => simulatedTap("Eliminar movimiento")}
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
    </AlertDialog>
  )
}

function AlertExample({
  size = "default",
  actionVariant = "destructive",
}: {
  size?: "default" | "sm"
  actionVariant?: "default" | "destructive" | "outline"
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        <Trash2Icon />
        Eliminar
      </AlertDialogTrigger>
      <AlertDialogContent size={size}>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Trash2Icon />
          </AlertDialogMedia>
          <AlertDialogTitle>¿Eliminar el movimiento?</AlertDialogTitle>
          <AlertDialogDescription>
            Se quitará de la lista y del saldo de la cuenta.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant={actionVariant}>
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export const alertDialogDemos: readonly GalleryDemoItem[] = [
  {
    label: "Confirmación destructiva",
    code: `
<AlertDialog>
  <AlertDialogTrigger render={<Button variant="destructive" />}>
    <Trash2Icon />
    Eliminar
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogMedia>
        <Trash2Icon />
      </AlertDialogMedia>
      <AlertDialogTitle>¿Eliminar el movimiento?</AlertDialogTitle>
      <AlertDialogDescription>
        Se quitará de la lista y del saldo de la cuenta.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancelar</AlertDialogCancel>
      <AlertDialogAction
        variant="destructive"
        onClick={() => simulatedTap("Eliminar")}
      >
        Eliminar
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
`,
    node: (
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="destructive" />}>
          <Trash2Icon />
          Eliminar
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <Trash2Icon />
            </AlertDialogMedia>
            <AlertDialogTitle>¿Eliminar el movimiento?</AlertDialogTitle>
            <AlertDialogDescription>
              Se quitará de la lista y del saldo de la cuenta.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => simulatedTap("Eliminar")}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ),
  },
  {
    label: "Confirmación de producto",
    code: `
<AlertDialog>
  <AlertDialogTrigger render={<Button variant="destructive" />}>
    <Trash2Icon />
    Abrir confirmación
  </AlertDialogTrigger>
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
        onClick={confirm}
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
</AlertDialog>
`,
    node: <ConfirmCompositionExample />,
  },
  {
    label: "Mientras la acción corre",
    code: `
<AlertDialogContent>
  <AlertDialogFooter>
    <AlertDialogCancel disabled>
      <XIcon className="size-4 shrink-0" aria-hidden="true" />
      Cancelar
    </AlertDialogCancel>
    <AlertDialogAction variant="destructive" disabled>
      <Spinner data-icon="inline-start" />
      Eliminando...
    </AlertDialogAction>
  </AlertDialogFooter>
</AlertDialogContent>
`,
    node: <ConfirmCompositionExample pending />,
  },
]

export const alertDialogVariantDemos: GalleryVariantGroupDemos = {
  "size (Content)": [
    { label: "default", node: <AlertExample /> },
    { label: "sm", node: <AlertExample size="sm" /> },
  ],
  "variant (Action)": [
    { label: "default", node: <AlertExample actionVariant="default" /> },
    {
      label: "destructive",
      node: <AlertExample actionVariant="destructive" />,
    },
    { label: "outline", node: <AlertExample actionVariant="outline" /> },
  ],
  states: [
    { label: "normal", node: <ConfirmCompositionExample /> },
    { label: "pending", node: <ConfirmCompositionExample pending /> },
  ],
}
