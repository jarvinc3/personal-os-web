import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { renderToStaticMarkup } from "react-dom/server"

import {
  Context,
  ContextContent,
  ContextContentHeader,
  ContextTrigger,
} from "./context"

describe("Context", () => {
  it("paints the trigger and the detail bar", () => {
    const markup = renderToStaticMarkup(
      <Context used={74} max={100} label="Uso diario" open>
        <ContextTrigger />
        <ContextContent>
          <ContextContentHeader />
        </ContextContent>
      </Context>
    )

    assert.match(markup, /74%/)
    assert.match(markup, /Uso diario/)
  })
})
