import Link from "next/link"
import {
  ChevronLeftIcon,
  EllipsisVerticalIcon,
  PencilIcon,
  PlusIcon,
  SaveIcon,
  Trash2Icon,
} from "lucide-react"
import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import { Button, buttonVariants } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { cn } from "@/src/shared/lib/utils"

import type { GalleryDemoItem } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const buttonDemos: readonly GalleryDemoItem[] = [
  {
    label: "Variantes",
    code: `
<div className="flex flex-wrap gap-2">
  <Button onClick={() => simulatedTap("Guardar")}>
    <SaveIcon />
    Guardar
  </Button>
  <Button variant="outline" onClick={() => simulatedTap("Editar")}>
    <PencilIcon />
    Editar
  </Button>
  <Button variant="secondary" onClick={() => simulatedTap("Agregar")}>
    <PlusIcon />
    Agregar
  </Button>
  <Button variant="ghost" onClick={() => simulatedTap("Más")}>
    <EllipsisVerticalIcon />
    Más
  </Button>
  <Button
    variant="destructive"
    onClick={() => simulatedTap("Eliminar")}
  >
    <Trash2Icon />
    Eliminar
  </Button>
  <Button variant="link" onClick={() => simulatedTap("Ver detalle")}>
    Ver detalle
  </Button>
</div>
`,
    node: (
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => simulatedTap("Guardar")}>
          <SaveIcon />
          Guardar
        </Button>
        <Button variant="outline" onClick={() => simulatedTap("Editar")}>
          <PencilIcon />
          Editar
        </Button>
        <Button variant="secondary" onClick={() => simulatedTap("Agregar")}>
          <PlusIcon />
          Agregar
        </Button>
        <Button variant="ghost" onClick={() => simulatedTap("Más")}>
          <EllipsisVerticalIcon />
          Más
        </Button>
        <Button variant="destructive" onClick={() => simulatedTap("Eliminar")}>
          <Trash2Icon />
          Eliminar
        </Button>
        <Button variant="link" onClick={() => simulatedTap("Ver detalle")}>
          Ver detalle
        </Button>
      </div>
    ),
  },
  {
    label: "Tamaños",
    code: `
<div className="flex flex-wrap items-center gap-2">
  <Button size="sm" onClick={() => simulatedTap("Pequeño")}>
    <PlusIcon />
    Pequeño
  </Button>
  <Button size="default" onClick={() => simulatedTap("Mediano")}>
    <PlusIcon />
    Mediano
  </Button>
  <Button size="lg" onClick={() => simulatedTap("Grande")}>
    <PlusIcon />
    Grande
  </Button>
  <Button
    size="icon"
    aria-label="Más acciones"
    onClick={() => simulatedTap("Solo icono")}
  >
    <EllipsisVerticalIcon />
  </Button>
  <Button
    size="icon-sm"
    aria-label="Editar"
    onClick={() => simulatedTap("Solo icono pequeño")}
  >
    <PencilIcon />
  </Button>
  <Button
    size="icon-lg"
    aria-label="Eliminar"
    variant="destructive"
    onClick={() => simulatedTap("Solo icono grande")}
  >
    <Trash2Icon />
  </Button>
</div>
`,
    node: (
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => simulatedTap("Pequeño")}>
          <PlusIcon />
          Pequeño
        </Button>
        <Button size="default" onClick={() => simulatedTap("Mediano")}>
          <PlusIcon />
          Mediano
        </Button>
        <Button size="lg" onClick={() => simulatedTap("Grande")}>
          <PlusIcon />
          Grande
        </Button>
        <Button
          size="icon"
          aria-label="Más acciones"
          onClick={() => simulatedTap("Solo icono")}
        >
          <EllipsisVerticalIcon />
        </Button>
        <Button
          size="icon-sm"
          aria-label="Editar"
          onClick={() => simulatedTap("Solo icono pequeño")}
        >
          <PencilIcon />
        </Button>
        <Button
          size="icon-lg"
          aria-label="Eliminar"
          variant="destructive"
          onClick={() => simulatedTap("Solo icono grande")}
        >
          <Trash2Icon />
        </Button>
      </div>
    ),
  },
  {
    label: "Pending y deshabilitado",
    code: `
<div className="flex flex-wrap gap-2">
  <Button disabled>
    <Spinner />
    Guardando
  </Button>
  <Button variant="outline" disabled>
    <SaveIcon />
    Deshabilitado
  </Button>
</div>
`,
    node: (
      <div className="flex flex-wrap gap-2">
        <Button disabled>
          <Spinner />
          Guardando
        </Button>
        <Button variant="outline" disabled>
          <SaveIcon />
          Deshabilitado
        </Button>
      </div>
    ),
  },
  {
    label: "Como Link",
    code: `
<Link
  href={APP_ROUTES.app.settingsAppearance}
  className={cn(buttonVariants({ variant: "outline" }))}
>
  <ChevronLeftIcon />
  Volver a Apariencia
</Link>
`,
    node: (
      <Link
        href={APP_ROUTES.app.settingsAppearance}
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        <ChevronLeftIcon />
        Volver a Apariencia
      </Link>
    ),
  },
]
