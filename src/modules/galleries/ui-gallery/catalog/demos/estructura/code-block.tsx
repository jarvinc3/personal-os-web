import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockLine,
} from "@/src/shared/components/ui/code-block"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

const VARIANT_CODE = `const total = "1850.00"`

export const codeBlockDemos: readonly GalleryDemoItem[] = [
  {
    label: "Con título y copiar",
    code: `
<CodeBlock className="w-full">
  <CodeBlockContent>
    {\`const total = formatFinanceMoney(amount, display)\`}
  </CodeBlockContent>
</CodeBlock>
`,
    node: (
      <CodeBlock className="w-full">
        <CodeBlockContent>
          {`const total = formatFinanceMoney(amount, display)`}
        </CodeBlockContent>
      </CodeBlock>
    ),
  },
]

export const codeBlockVariantDemos: GalleryVariantGroupDemos = {
  variant: [
    {
      label: "default",
      node: (
        <CodeBlock className="w-full max-w-xs" size="sm">
          <CodeBlockContent>{VARIANT_CODE}</CodeBlockContent>
        </CodeBlock>
      ),
    },
    {
      label: "destructive",
      node: (
        <CodeBlock variant="destructive" className="w-full max-w-xs" size="sm">
          <CodeBlockContent>{VARIANT_CODE}</CodeBlockContent>
        </CodeBlock>
      ),
    },
  ],
  size: [
    {
      label: "default",
      node: (
        <CodeBlock className="w-full max-w-xs">
          <CodeBlockContent>{VARIANT_CODE}</CodeBlockContent>
        </CodeBlock>
      ),
    },
    {
      label: "sm",
      node: (
        <CodeBlock size="sm" className="w-full max-w-xs">
          <CodeBlockContent>{VARIANT_CODE}</CodeBlockContent>
        </CodeBlock>
      ),
    },
  ],
  states: [
    {
      label: "con wrap",
      node: (
        <CodeBlock size="sm" className="w-full max-w-xs">
          <CodeBlockContent wrap>
            {'const nombre = "Suscripciones y servicios digitales"'}
          </CodeBlockContent>
        </CodeBlock>
      ),
    },
    {
      label: "con números de línea",
      node: (
        <CodeBlock size="sm" className="w-full max-w-xs">
          <CodeBlockContent lineNumbers>
            {'const total = "1850.00"\nconst moneda = "DOP"'}
          </CodeBlockContent>
        </CodeBlock>
      ),
    },
  ],
  "variant (Line)": [
    {
      label: "added",
      node: (
        <CodeBlock size="sm" className="w-full max-w-xs">
          <CodeBlockContent>
            <CodeBlockLine>{'const total = "1850.00"'}</CodeBlockLine>
            <CodeBlockLine variant="added">
              {'const moneda = "DOP"'}
            </CodeBlockLine>
          </CodeBlockContent>
        </CodeBlock>
      ),
    },
    {
      label: "removed",
      node: (
        <CodeBlock size="sm" className="w-full max-w-xs">
          <CodeBlockContent>
            <CodeBlockLine>{'const total = "1850.00"'}</CodeBlockLine>
            <CodeBlockLine variant="removed">
              {'const moneda = "USD"'}
            </CodeBlockLine>
          </CodeBlockContent>
        </CodeBlock>
      ),
    },
    {
      label: "highlighted",
      node: (
        <CodeBlock size="sm" className="w-full max-w-xs">
          <CodeBlockContent>
            <CodeBlockLine>{'const total = "1850.00"'}</CodeBlockLine>
            <CodeBlockLine variant="highlighted">
              {'const moneda = "DOP"'}
            </CodeBlockLine>
          </CodeBlockContent>
        </CodeBlock>
      ),
    },
  ],
}
