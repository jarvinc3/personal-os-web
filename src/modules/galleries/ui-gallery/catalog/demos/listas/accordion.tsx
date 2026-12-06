import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/src/shared/components/ui/accordion"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const accordionDemos: readonly GalleryDemoItem[] = [
  {
    label: "Con un panel abierto",
    code: `
<Accordion defaultValue={["datos"]} className="w-full">
  <AccordionItem value="datos">
    <AccordionTrigger>¿Qué datos se importan?</AccordionTrigger>
    <AccordionContent>
      Solo los movimientos del período elegido; el correo queda como
      evidencia.
    </AccordionContent>
  </AccordionItem>
  <AccordionItem value="privacidad">
    <AccordionTrigger>¿Puedo revocarlo?</AccordionTrigger>
    <AccordionContent>
      Sí, desde Ajustes → Privacidad, sin borrar los movimientos.
    </AccordionContent>
  </AccordionItem>
</Accordion>
`,
    node: (
      <Accordion defaultValue={["datos"]} className="w-full">
        <AccordionItem value="datos">
          <AccordionTrigger>¿Qué datos se importan?</AccordionTrigger>
          <AccordionContent>
            Solo los movimientos del período elegido; el correo queda como
            evidencia.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="privacidad">
          <AccordionTrigger>¿Puedo revocarlo?</AccordionTrigger>
          <AccordionContent>
            Sí, desde Ajustes → Privacidad, sin borrar los movimientos.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
  },
]

export const accordionVariantDemos: GalleryVariantGroupDemos = {
  multiple: [
    {
      label: "false",
      node: (
        <Accordion defaultValue={["datos"]} className="w-full max-w-sm">
          <AccordionItem value="datos">
            <AccordionTrigger>¿Qué datos se importan?</AccordionTrigger>
            <AccordionContent>Solo el período elegido.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="privacidad">
            <AccordionTrigger>¿Puedo revocarlo?</AccordionTrigger>
            <AccordionContent>Desde Ajustes → Privacidad.</AccordionContent>
          </AccordionItem>
        </Accordion>
      ),
    },
    {
      label: "true",
      node: (
        <Accordion
          multiple
          defaultValue={["datos", "privacidad"]}
          className="w-full max-w-sm"
        >
          <AccordionItem value="datos">
            <AccordionTrigger>¿Qué datos se importan?</AccordionTrigger>
            <AccordionContent>Solo el período elegido.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="privacidad">
            <AccordionTrigger>¿Puedo revocarlo?</AccordionTrigger>
            <AccordionContent>Desde Ajustes → Privacidad.</AccordionContent>
          </AccordionItem>
        </Accordion>
      ),
    },
  ],
  states: [
    {
      label: "open",
      node: (
        <Accordion defaultValue={["datos"]} className="w-full max-w-sm">
          <AccordionItem value="datos">
            <AccordionTrigger>¿Qué datos se importan?</AccordionTrigger>
            <AccordionContent>Solo el período elegido.</AccordionContent>
          </AccordionItem>
        </Accordion>
      ),
    },
    {
      label: "closed",
      node: (
        <Accordion className="w-full max-w-sm">
          <AccordionItem value="datos">
            <AccordionTrigger>¿Qué datos se importan?</AccordionTrigger>
            <AccordionContent>Solo el período elegido.</AccordionContent>
          </AccordionItem>
        </Accordion>
      ),
    },
    {
      label: "disabled",
      node: (
        <Accordion className="w-full max-w-sm">
          <AccordionItem value="datos" disabled>
            <AccordionTrigger>¿Qué datos se importan?</AccordionTrigger>
            <AccordionContent>Solo el período elegido.</AccordionContent>
          </AccordionItem>
        </Accordion>
      ),
    },
  ],
}
