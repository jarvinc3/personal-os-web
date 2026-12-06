import Image from "next/image"
import { FileTextIcon, XIcon } from "lucide-react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/src/shared/components/ui/attachment"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

const ATTACHMENT_FILE = {
  title: "estado-de-cuenta.pdf",
  description: "PDF · 2.4 MB",
}

export const attachmentDemos: readonly GalleryDemoItem[] = [
  {
    label: "Terminado, en proceso y con error",
    code: `
<div className="flex w-full flex-col gap-3">
  <Attachment className="w-full">
    <AttachmentMedia>
      <FileTextIcon />
    </AttachmentMedia>
    <AttachmentContent>
      <AttachmentTitle>estado-de-cuenta.pdf</AttachmentTitle>
      <AttachmentDescription>PDF · 2.4 MB</AttachmentDescription>
    </AttachmentContent>
    <AttachmentActions>
      <AttachmentAction aria-label="Quitar estado de cuenta">
        <XIcon />
      </AttachmentAction>
    </AttachmentActions>
  </Attachment>
  <Attachment className="w-full" state="uploading">
    <AttachmentMedia>
      <FileTextIcon />
    </AttachmentMedia>
    <AttachmentContent>
      <AttachmentTitle>movimientos.csv</AttachmentTitle>
      <AttachmentDescription>Subiendo · 18 KB</AttachmentDescription>
    </AttachmentContent>
  </Attachment>
  <Attachment className="w-full" state="error">
    <AttachmentMedia>
      <FileTextIcon />
    </AttachmentMedia>
    <AttachmentContent>
      <AttachmentTitle>recibo.jpg</AttachmentTitle>
      <AttachmentDescription>
        No se pudo leer el archivo
      </AttachmentDescription>
    </AttachmentContent>
  </Attachment>
</div>
`,
    node: (
      <div className="flex w-full flex-col gap-3">
        <Attachment className="w-full">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>estado-de-cuenta.pdf</AttachmentTitle>
            <AttachmentDescription>PDF · 2.4 MB</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction aria-label="Quitar estado de cuenta">
              <XIcon />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
        <Attachment className="w-full" state="uploading">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>movimientos.csv</AttachmentTitle>
            <AttachmentDescription>Subiendo · 18 KB</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
        <Attachment className="w-full" state="error">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>recibo.jpg</AttachmentTitle>
            <AttachmentDescription>
              No se pudo leer el archivo
            </AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      </div>
    ),
  },
]

export const attachmentVariantDemos: GalleryVariantGroupDemos = {
  state: [
    {
      label: "idle",
      node: (
        <Attachment state="idle" className="w-full max-w-sm">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>recibo.jpg</AttachmentTitle>
            <AttachmentDescription>Listo para subir</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ),
    },
    {
      label: "uploading",
      node: (
        <Attachment state="uploading" className="w-full max-w-sm">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>movimientos.csv</AttachmentTitle>
            <AttachmentDescription>Subiendo · 18 KB</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ),
    },
    {
      label: "processing",
      node: (
        <Attachment state="processing" className="w-full max-w-sm">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>movimientos.csv</AttachmentTitle>
            <AttachmentDescription>Leyendo el archivo</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ),
    },
    {
      label: "error",
      node: (
        <Attachment state="error" className="w-full max-w-sm">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>recibo.jpg</AttachmentTitle>
            <AttachmentDescription>
              No se pudo leer el archivo
            </AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ),
    },
    {
      label: "done",
      node: (
        <Attachment state="done" className="w-full max-w-sm">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{ATTACHMENT_FILE.title}</AttachmentTitle>
            <AttachmentDescription>
              {ATTACHMENT_FILE.description}
            </AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction aria-label="Quitar estado de cuenta">
              <XIcon />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      ),
    },
  ],
  size: [
    {
      label: "default",
      node: (
        <Attachment size="default" className="w-full max-w-sm">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{ATTACHMENT_FILE.title}</AttachmentTitle>
            <AttachmentDescription>
              {ATTACHMENT_FILE.description}
            </AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ),
    },
    {
      label: "sm",
      node: (
        <Attachment size="sm" className="w-full max-w-sm">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{ATTACHMENT_FILE.title}</AttachmentTitle>
            <AttachmentDescription>
              {ATTACHMENT_FILE.description}
            </AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ),
    },
    {
      label: "xs",
      node: (
        <Attachment size="xs" className="w-full max-w-sm">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{ATTACHMENT_FILE.title}</AttachmentTitle>
            <AttachmentDescription>
              {ATTACHMENT_FILE.description}
            </AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ),
    },
  ],
  orientation: [
    {
      label: "horizontal",
      node: (
        <Attachment orientation="horizontal" className="w-full max-w-sm">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{ATTACHMENT_FILE.title}</AttachmentTitle>
            <AttachmentDescription>
              {ATTACHMENT_FILE.description}
            </AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ),
    },
    {
      label: "vertical",
      node: (
        <Attachment orientation="vertical" className="w-40">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{ATTACHMENT_FILE.title}</AttachmentTitle>
            <AttachmentDescription>
              {ATTACHMENT_FILE.description}
            </AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ),
    },
  ],
  "variant (Media)": [
    {
      label: "icon",
      node: (
        <Attachment className="w-full max-w-sm">
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{ATTACHMENT_FILE.title}</AttachmentTitle>
            <AttachmentDescription>
              {ATTACHMENT_FILE.description}
            </AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ),
    },
    {
      label: "image",
      node: (
        <Attachment className="w-full max-w-sm">
          <AttachmentMedia variant="image">
            <Image src="/images/image.png" alt="" width={40} height={40} />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>captura.png</AttachmentTitle>
            <AttachmentDescription>Imagen · 204 KB</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ),
    },
  ],
}
