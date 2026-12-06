import {
  CopyIcon,
  EllipsisVerticalIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import { Button } from "@/src/shared/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/shared/components/ui/dropdown-menu"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

function MenuExample({
  destructive = false,
  checked = false,
  disabled = false,
}: {
  destructive?: boolean
  checked?: boolean
  disabled?: boolean
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        <EllipsisVerticalIcon />
        Más
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
          <DropdownMenuItem>
            <PencilIcon />
            Editar
          </DropdownMenuItem>
          <DropdownMenuCheckboxItem checked={checked}>
            Destacar
          </DropdownMenuCheckboxItem>
          <DropdownMenuItem variant={destructive ? "destructive" : "default"}>
            <Trash2Icon />
            Eliminar
          </DropdownMenuItem>
          <DropdownMenuItem disabled={disabled}>
            <CopyIcon />
            Duplicar
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export const dropdownMenuDemos: readonly GalleryDemoItem[] = [
  {
    label: "Menú de acciones",
    code: `
<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant="outline" />}>
    <EllipsisVerticalIcon />
    Más
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuGroup>
      <DropdownMenuLabel>Acciones</DropdownMenuLabel>
      <DropdownMenuItem onClick={() => simulatedTap("Editar")}>
        <PencilIcon />
        Editar
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => simulatedTap("Duplicar")}>
        <CopyIcon />
        Duplicar
      </DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuSeparator />
    <DropdownMenuItem
      variant="destructive"
      onClick={() => simulatedTap("Eliminar")}
    >
      <Trash2Icon />
      Eliminar
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
`,
    node: (
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          <EllipsisVerticalIcon />
          Más
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => simulatedTap("Editar")}>
              <PencilIcon />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => simulatedTap("Duplicar")}>
              <CopyIcon />
              Duplicar
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => simulatedTap("Eliminar")}
          >
            <Trash2Icon />
            Eliminar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
]

export const dropdownMenuVariantDemos: GalleryVariantGroupDemos = {
  "variant (Item)": [
    { label: "default", node: <MenuExample /> },
    { label: "destructive", node: <MenuExample destructive /> },
  ],
  estados: [
    { label: "open", node: <MenuExample /> },
    { label: "closed", node: <MenuExample /> },
    { label: "checked", node: <MenuExample checked /> },
    { label: "disabled", node: <MenuExample disabled /> },
  ],
}
