import Image from "next/image"
import {
  BellIcon,
  FileTextIcon,
  InboxIcon,
  SettingsIcon,
  Trash2Icon,
} from "lucide-react"
import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"

import type { GalleryVariantGroupDemos } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const itemVariantDemos: GalleryVariantGroupDemos = {
  variant: [
    {
      label: "default",
      node: (
        <Item className="w-full max-w-sm">
          <ItemMedia variant="icon">
            <InboxIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Importación completada</ItemTitle>
            <ItemDescription>12 movimientos</ItemDescription>
          </ItemContent>
        </Item>
      ),
    },
    {
      label: "outline",
      node: (
        <Item variant="outline" className="w-full max-w-sm">
          <ItemMedia variant="icon">
            <FileTextIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Revisión pendiente</ItemTitle>
            <ItemDescription>Tres correos</ItemDescription>
          </ItemContent>
        </Item>
      ),
    },
    {
      label: "muted",
      node: (
        <Item variant="muted" className="w-full max-w-sm">
          <ItemMedia variant="icon">
            <SettingsIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Ajustes</ItemTitle>
            <ItemDescription>Apariencia y avisos</ItemDescription>
          </ItemContent>
        </Item>
      ),
    },
  ],
  size: [
    {
      label: "default",
      node: (
        <Item size="default" className="w-full max-w-sm">
          <ItemMedia variant="icon">
            <BellIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Tamaño default</ItemTitle>
            <ItemDescription>Media de 40 px</ItemDescription>
          </ItemContent>
        </Item>
      ),
    },
    {
      label: "sm",
      node: (
        <Item size="sm" className="w-full max-w-sm">
          <ItemMedia variant="icon">
            <BellIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Tamaño sm</ItemTitle>
            <ItemDescription>Media de 32 px</ItemDescription>
          </ItemContent>
        </Item>
      ),
    },
    {
      label: "xs",
      node: (
        <Item size="xs" className="w-full max-w-sm">
          <ItemMedia variant="icon">
            <BellIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Tamaño xs</ItemTitle>
            <ItemDescription>Media de 24 px</ItemDescription>
          </ItemContent>
        </Item>
      ),
    },
  ],
  states: [
    {
      label: "normal",
      node: (
        <Item className="w-full max-w-sm">
          <ItemMedia variant="icon">
            <InboxIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Importación completada</ItemTitle>
          </ItemContent>
        </Item>
      ),
    },
    {
      label: "interactive (render)",
      node: (
        <Item
          render={<button type="button" />}
          className="w-full max-w-sm"
          onClick={() => simulatedTap("Abrir detalle")}
        >
          <ItemMedia variant="icon">
            <FileTextIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Abrir detalle</ItemTitle>
            <ItemDescription>Se puede pulsar</ItemDescription>
          </ItemContent>
        </Item>
      ),
    },
    {
      label: "disabled por el padre",
      node: (
        <div
          aria-disabled="true"
          className="pointer-events-none w-full max-w-sm opacity-50"
        >
          <Item>
            <ItemMedia variant="icon">
              <Trash2Icon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Archivar</ItemTitle>
              <ItemDescription>No disponible ahora</ItemDescription>
            </ItemContent>
          </Item>
        </div>
      ),
    },
  ],
  "variant (Media)": [
    {
      label: "default",
      node: (
        <Item className="w-full max-w-sm">
          <ItemMedia>
            <BellIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Sin fondo</ItemTitle>
            <ItemDescription>La media queda desnuda</ItemDescription>
          </ItemContent>
        </Item>
      ),
    },
    {
      label: "icon",
      node: (
        <Item className="w-full max-w-sm">
          <ItemMedia variant="icon">
            <BellIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Con fondo</ItemTitle>
            <ItemDescription>Icono dentro de un círculo</ItemDescription>
          </ItemContent>
        </Item>
      ),
    },
    {
      label: "image",
      node: (
        <Item className="w-full max-w-sm">
          <ItemMedia variant="image">
            <Image src="/images/image.png" alt="" width={40} height={40} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Con imagen</ItemTitle>
            <ItemDescription>Miniatura recortada</ItemDescription>
          </ItemContent>
        </Item>
      ),
    },
  ],
}
