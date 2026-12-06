import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/src/shared/components/ui/avatar"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const avatarDemos: readonly GalleryDemoItem[] = [
  {
    label: "Tamaños, iniciales y grupo",
    code: `
<div className="flex flex-wrap items-center gap-3">
  <Avatar>
    <AvatarFallback>JA</AvatarFallback>
  </Avatar>
  <Avatar size="lg">
    <AvatarFallback>MR</AvatarFallback>
  </Avatar>
  <Avatar size="sm">
    <AvatarFallback>LC</AvatarFallback>
  </Avatar>
  <AvatarGroup>
    <Avatar>
      <AvatarFallback>JA</AvatarFallback>
    </Avatar>
    <Avatar>
      <AvatarFallback>MR</AvatarFallback>
    </Avatar>
    <AvatarGroupCount>+3</AvatarGroupCount>
  </AvatarGroup>
</div>
`,
    node: (
      <div className="flex flex-wrap items-center gap-3">
        <Avatar>
          <AvatarFallback>JA</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarFallback>MR</AvatarFallback>
        </Avatar>
        <Avatar size="sm">
          <AvatarFallback>LC</AvatarFallback>
        </Avatar>
        <AvatarGroup>
          <Avatar>
            <AvatarFallback>JA</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>MR</AvatarFallback>
          </Avatar>
          <AvatarGroupCount>+3</AvatarGroupCount>
        </AvatarGroup>
      </div>
    ),
  },
]

export const avatarVariantDemos: GalleryVariantGroupDemos = {
  size: [
    {
      label: "sm",
      node: (
        <Avatar size="sm">
          <AvatarFallback>LC</AvatarFallback>
        </Avatar>
      ),
    },
    {
      label: "default",
      node: (
        <Avatar>
          <AvatarFallback>JA</AvatarFallback>
        </Avatar>
      ),
    },
    {
      label: "lg",
      node: (
        <Avatar size="lg">
          <AvatarFallback>MR</AvatarFallback>
        </Avatar>
      ),
    },
  ],
  states: [
    {
      label: "image",
      node: (
        <Avatar>
          <AvatarImage src="/assets/icon.png" alt="Icono de la app" />
          <AvatarFallback>JA</AvatarFallback>
        </Avatar>
      ),
    },
    {
      label: "fallback",
      node: (
        <Avatar>
          <AvatarFallback>JA</AvatarFallback>
        </Avatar>
      ),
    },
    {
      label: "missing image",
      node: (
        <Avatar>
          <AvatarImage src="/assets/no-existe.png" alt="Imagen que falla" />
          <AvatarFallback>MR</AvatarFallback>
        </Avatar>
      ),
    },
  ],
}
