import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/shared/components/ui/card"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const cardDemos: readonly GalleryDemoItem[] = [
  {
    label: "Card completa",
    code: `
<Card className="w-full max-w-sm">
  <CardHeader>
    <CardTitle>Resumen del mes</CardTitle>
    <CardDescription>Movimientos y pendientes</CardDescription>
  </CardHeader>
  <CardContent>
    <span className="text-lg font-semibold">12 movimientos</span>
  </CardContent>
  <CardFooter>
    <span className="text-xs text-muted-foreground">
      Actualizado hoy
    </span>
  </CardFooter>
</Card>
`,
    node: (
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Resumen del mes</CardTitle>
          <CardDescription>Movimientos y pendientes</CardDescription>
        </CardHeader>
        <CardContent>
          <span className="text-lg font-semibold">12 movimientos</span>
        </CardContent>
        <CardFooter>
          <span className="text-xs text-muted-foreground">Actualizado hoy</span>
        </CardFooter>
      </Card>
    ),
  },
  {
    label: "Tamaño sm",
    code: `
<Card size="sm" className="w-full max-w-sm">
  <CardTitle>Ajustes rápidos</CardTitle>
  <CardContent>
    <span className="text-sm text-muted-foreground">
      Apariencia y avisos
    </span>
  </CardContent>
</Card>
`,
    node: (
      <Card size="sm" className="w-full max-w-sm">
        <CardTitle>Ajustes rápidos</CardTitle>
        <CardContent>
          <span className="text-sm text-muted-foreground">
            Apariencia y avisos
          </span>
        </CardContent>
      </Card>
    ),
  },
]

export const cardVariantDemos: GalleryVariantGroupDemos = {
  size: [
    {
      label: "default",
      node: (
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Resumen del mes</CardTitle>
            <CardDescription>Movimientos y pendientes</CardDescription>
          </CardHeader>
          <CardContent>
            <span className="text-lg font-semibold">12 movimientos</span>
          </CardContent>
        </Card>
      ),
    },
    {
      label: "sm",
      node: (
        <Card size="sm" className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Ajustes rápidos</CardTitle>
            <CardDescription>Sin mover el foco</CardDescription>
          </CardHeader>
          <CardContent>
            <span className="text-sm">3 pendientes</span>
          </CardContent>
        </Card>
      ),
    },
  ],
  className: [
    {
      label: "ajustes de ancho y composición",
      node: (
        <Card className="w-full max-w-xs">
          <CardHeader>
            <CardTitle>Ancho propio</CardTitle>
            <CardDescription>max-w-xs sobre la Card</CardDescription>
          </CardHeader>
          <CardContent>
            <span className="text-sm">Composición ajustada</span>
          </CardContent>
          <CardFooter>
            <span className="text-xs text-muted-foreground">Hoy</span>
          </CardFooter>
        </Card>
      ),
    },
  ],
}
