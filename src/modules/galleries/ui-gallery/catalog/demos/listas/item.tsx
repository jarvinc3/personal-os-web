import Link from "next/link"
import {
  BellIcon,
  ChevronRightIcon,
  FileTextIcon,
  InboxIcon,
  SettingsIcon,
} from "lucide-react"
import { Card } from "@/src/shared/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { Switch } from "@/src/shared/components/ui/switch"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

import type { GalleryDemoItem } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const itemDemos: readonly GalleryDemoItem[] = [
  {
    label: "Con media, descripción y acción",
    code: `
<ItemGroup className="w-full">
  <Item>
    <ItemMedia variant="icon">
      <InboxIcon />
    </ItemMedia>
    <ItemContent>
      <ItemTitle>Importación completada</ItemTitle>
      <ItemDescription>12 movimientos</ItemDescription>
    </ItemContent>
    <ItemActions>
      <ItemValue>Hoy</ItemValue>
    </ItemActions>
  </Item>
  <Item variant="outline">
    <ItemMedia variant="icon">
      <FileTextIcon />
    </ItemMedia>
    <ItemContent>
      <ItemTitle>Revisión pendiente</ItemTitle>
      <ItemDescription>Tres correos</ItemDescription>
    </ItemContent>
  </Item>
  <Item
    variant="muted"
    render={<Link href={APP_ROUTES.app.settingsAppearance} />}
  >
    <ItemMedia variant="icon">
      <SettingsIcon />
    </ItemMedia>
    <ItemContent>
      <ItemTitle>Ajustes</ItemTitle>
      <ItemDescription>Apariencia y avisos</ItemDescription>
    </ItemContent>
  </Item>
</ItemGroup>
`,
    node: (
      <ItemGroup className="w-full">
        <Item>
          <ItemMedia variant="icon">
            <InboxIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Importación completada</ItemTitle>
            <ItemDescription>12 movimientos</ItemDescription>
          </ItemContent>
          <ItemActions>
            <ItemValue>Hoy</ItemValue>
          </ItemActions>
        </Item>
        <Item variant="outline">
          <ItemMedia variant="icon">
            <FileTextIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Revisión pendiente</ItemTitle>
            <ItemDescription>Tres correos</ItemDescription>
          </ItemContent>
        </Item>
        <Item
          variant="muted"
          render={<Link href={APP_ROUTES.app.settingsAppearance} />}
        >
          <ItemMedia variant="icon">
            <SettingsIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Ajustes</ItemTitle>
            <ItemDescription>Apariencia y avisos</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
    ),
  },
  {
    label: "Filas planas dentro de una Card",
    code: `
<Card className="w-full gap-0 bg-card p-1">
  <ItemGroup className="gap-0 divide-y divide-border/60">
    <Item
      variant="plain"
      className="min-h-[52px] px-3 py-3"
      render={<Link href={APP_ROUTES.app.settingsAccount} />}
    >
      <ItemMedia className="size-9 rounded-md bg-muted">
        <SettingsIcon className="size-4.5" />
      </ItemMedia>
      <ItemContent className="gap-0.5">
        <ItemTitle className="text-sm font-normal md:text-base">
          Perfil
        </ItemTitle>
        <ItemDescription className="text-xs">
          Nombre, correo y foto
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <ChevronRightIcon className="size-4.5 text-muted-foreground" />
      </ItemActions>
    </Item>
    <Item variant="plain" className="min-h-[52px] px-3 py-3">
      <ItemMedia className="size-9 rounded-md bg-muted">
        <BellIcon className="size-4.5" />
      </ItemMedia>
      <ItemContent className="gap-0.5">
        <ItemTitle className="text-sm font-normal md:text-base">
          Avisos
        </ItemTitle>
        <ItemDescription className="text-xs">
          Recibir un aviso al llegar un cobro
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <Switch defaultChecked />
      </ItemActions>
    </Item>
  </ItemGroup>
</Card>
`,
    node: (
      <Card className="w-full gap-0 bg-card p-1">
        <ItemGroup className="gap-0 divide-y divide-border/60">
          <Item
            variant="plain"
            className="min-h-[52px] px-3 py-3"
            render={<Link href={APP_ROUTES.app.settingsAccount} />}
          >
            <ItemMedia className="size-9 rounded-md bg-muted">
              <SettingsIcon className="size-4.5" />
            </ItemMedia>
            <ItemContent className="gap-0.5">
              <ItemTitle className="text-sm font-normal md:text-base">
                Perfil
              </ItemTitle>
              <ItemDescription className="text-xs">
                Nombre, correo y foto
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <ChevronRightIcon className="size-4.5 text-muted-foreground" />
            </ItemActions>
          </Item>
          <Item variant="plain" className="min-h-[52px] px-3 py-3">
            <ItemMedia className="size-9 rounded-md bg-muted">
              <BellIcon className="size-4.5" />
            </ItemMedia>
            <ItemContent className="gap-0.5">
              <ItemTitle className="text-sm font-normal md:text-base">
                Avisos
              </ItemTitle>
              <ItemDescription className="text-xs">
                Recibir un aviso al llegar un cobro
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Switch defaultChecked />
            </ItemActions>
          </Item>
        </ItemGroup>
      </Card>
    ),
  },
]
