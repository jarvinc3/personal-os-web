"use client"

import { FileCodeIcon } from "lucide-react"

import { HighlightedCode } from "@/src/modules/galleries/ui-gallery/highlighted-code"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/src/shared/components/ui/code-block"

export function CodeSample({ code, title }: { code: string; title?: string }) {
  return (
    <CodeBlock className="w-full" size="sm">
      <CodeBlockHeader>
        <CodeBlockTitle>
          <FileCodeIcon />
          {title ?? "tsx"}
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton
            value={code}
            aria-label="Copiar código"
            className="opacity-100"
          />
        </CodeBlockActions>
      </CodeBlockHeader>
      <HighlightedCode code={code} />
    </CodeBlock>
  )
}
