import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  applyCalculatorKey,
  calculatorCommitValue,
  calculatorHeadline,
  CALCULATOR_OPS,
  createCalculatorState,
  formatCalculatorDisplay,
  formatCalculatorHeadline,
  isCalculatorOp,
  type CalculatorKey,
  type CalculatorState,
} from "./amount-calculator.ts"

function type(keys: CalculatorKey[], seed?: string): CalculatorState {
  return keys.reduce(
    (state, key) => applyCalculatorKey(state, key),
    createCalculatorState(seed)
  )
}

describe("isCalculatorOp", () => {
  it("accepts the four operators and rejects the rest", () => {
    for (const op of CALCULATOR_OPS) {
      assert.equal(isCalculatorOp(op), true)
    }
    assert.equal(isCalculatorOp("7"), false)
    assert.equal(isCalculatorOp("="), false)
  })
})

describe("formatCalculatorDisplay", () => {
  it("drops the floating noise and keeps meaningful decimals", () => {
    assert.equal(formatCalculatorDisplay(0.1 + 0.2), "0.3")
    assert.equal(formatCalculatorDisplay(12.345), "12.345")
    assert.equal(formatCalculatorDisplay(0), "0")
  })

  it("falls back to 0 when the number is not finite", () => {
    assert.equal(formatCalculatorDisplay(Number.NaN), "0")
    assert.equal(formatCalculatorDisplay(Number.POSITIVE_INFINITY), "0")
  })
})

describe("createCalculatorState", () => {
  it("starts at 0 without a seed", () => {
    assert.deepEqual(createCalculatorState(), {
      parts: [],
      draft: "0",
      justEvaluated: false,
    })
  })

  it("seeds the display with the committed amount", () => {
    assert.equal(createCalculatorState("1250.5").draft, "1250.5")
    assert.equal(createCalculatorState("   ").draft, "0")
    assert.equal(createCalculatorState("no es un número").draft, "0")
  })
})

describe("applyCalculatorKey", () => {
  it("writes digits and starts a fresh number after evaluating", () => {
    assert.equal(type(["4", "2"]).draft, "42")
    assert.equal(type(["7", "=", "9"]).draft, "9")
  })

  it("ignores an unknown key", () => {
    const state = createCalculatorState("5")
    assert.deepEqual(applyCalculatorKey(state, "x" as CalculatorKey), state)
  })

  it("adds a single decimal mark", () => {
    assert.equal(type(["."]).draft, "0.")
    assert.equal(type(["3", ".", "5", "."]).draft, "3.5")
    assert.equal(type(["8", "=", "."]).draft, "0.")
  })

  it("clears everything with C", () => {
    assert.deepEqual(applyCalculatorKey(type(["1", "+", "2"]), "C"), {
      parts: [],
      draft: "0",
      justEvaluated: false,
    })
  })

  it("adds, subtracts, multiplies and divides", () => {
    assert.equal(
      calculatorCommitValue(
        type(["5", "8", "9", "0", "5", "6", "×", "5", "6"])
      ),
      "32987136"
    )
    assert.equal(calculatorCommitValue(type(["9", "-", "4"])), "5")
    assert.equal(calculatorCommitValue(type(["9", "+", "4"])), "13")
    assert.equal(calculatorCommitValue(type(["9", "÷", "4"])), "2.25")
  })

  it("returns 0 when dividing by zero", () => {
    assert.equal(calculatorCommitValue(type(["8", "÷", "0"])), "0")
  })

  it("replaces the pending operator when another one arrives", () => {
    assert.deepEqual(type(["5", "+", "×"]).parts, ["5", "×"])
    assert.deepEqual(type(["5"]).parts, [])
  })

  it("starts from 0 when the first key is an operator", () => {
    assert.deepEqual(type(["×"]).parts, ["0", "×"])
  })

  it("continues with the result after evaluating", () => {
    const state = type(["6", "+", "4", "=", "+"])
    assert.deepEqual(state.parts, ["10", "+"])
    assert.equal(state.draft, null)
  })

  it("normalizes a trailing decimal before the operator", () => {
    assert.deepEqual(type(["7", ".", "+"]).parts, ["7", "+"])
  })

  it("applies percent over the current number", () => {
    assert.equal(type(["5", "0", "%"]).draft, "0.5")
    assert.equal(type(["2", "0", "0", "%"]).draft, "2")
  })

  it("turns a percentage of the evaluated result", () => {
    assert.equal(type(["1", "0", "+", "5", "=", "%"]).draft, "0.15")
  })

  it("backspaces a digit and stops at 0", () => {
    assert.equal(type(["1", "2", "backspace"]).draft, "1")
    assert.equal(type(["backspace"]).draft, "0")
    assert.equal(type(["5", "=", "backspace"]).draft, "0")
  })

  it("backspaces an operator and recovers the previous operand", () => {
    assert.deepEqual(type(["1", "2", "+", "backspace"]), {
      parts: [],
      draft: "12",
      justEvaluated: false,
    })
    assert.deepEqual(type(["1", "+", "backspace"]), {
      parts: [],
      draft: "1",
      justEvaluated: false,
    })
    assert.deepEqual(type(["1", "+", "2", "+", "backspace"]), {
      parts: ["1", "+"],
      draft: "2",
      justEvaluated: false,
    })
    assert.deepEqual(type(["1", "+", "2", "backspace"]), {
      parts: ["1", "+"],
      draft: null,
      justEvaluated: false,
    })
  })

  it("clears the draft when an operator follows a single digit backspace", () => {
    assert.deepEqual(type(["1", "+", "7", "backspace"]), {
      parts: ["1", "+"],
      draft: null,
      justEvaluated: false,
    })
  })

  it("turns a percent into zero while no number is being typed", () => {
    assert.equal(type(["5", "+", "%"]).draft, "0")
  })
})

describe("calculatorCommitValue", () => {
  it("reads the number being typed even with a trailing decimal", () => {
    assert.equal(calculatorCommitValue(type(["5", "."])), "5")
  })

  it("returns zero for an operation with nothing in it", () => {
    assert.equal(
      calculatorCommitValue({ parts: [], draft: null, justEvaluated: false }),
      "0"
    )
  })
})

describe("calculatorHeadline", () => {
  it("shows the current operation", () => {
    assert.equal(calculatorHeadline(createCalculatorState()), "0")
    assert.equal(calculatorHeadline(createCalculatorState("42")), "42")
    assert.equal(
      calculatorHeadline({ parts: [], draft: null, justEvaluated: false }),
      "0"
    )
    assert.equal(
      calculatorHeadline(type(["5", "8", "9", "0", "5", "6", "×", "5", "6"])),
      "589056 × 56"
    )
  })

  it("ignores the pending operator while nothing follows", () => {
    assert.equal(calculatorHeadline(type(["8", "+"])), "8 +")
  })
})

describe("formatCalculatorHeadline", () => {
  it("groups thousands and keeps the decimal mark of the locale", () => {
    assert.equal(
      formatCalculatorHeadline("1000 × 2000", "en-US"),
      "1,000 × 2,000"
    )
    assert.equal(formatCalculatorHeadline("1234.5 + 6", "es-ES"), "1234,5 + 6")
  })

  it("keeps an integer without decimals", () => {
    assert.equal(formatCalculatorHeadline("12", "en-US"), "12")
  })
})

describe("applyCalculatorKey on a state that the keys cannot build", () => {
  it("continues the operation from a number that has no draft", () => {
    assert.deepEqual(
      applyCalculatorKey(
        { parts: ["5"], draft: null, justEvaluated: false },
        "+"
      ),
      { parts: ["5", "+"], draft: null, justEvaluated: false }
    )
  })

  it("starts from zero when there is neither draft nor part", () => {
    assert.deepEqual(
      applyCalculatorKey({ parts: [], draft: null, justEvaluated: false }, "-"),
      { parts: ["0", "-"], draft: null, justEvaluated: false }
    )
  })

  it("continues from zero after evaluating with no draft left", () => {
    assert.deepEqual(
      applyCalculatorKey(
        { parts: ["5", "+"], draft: null, justEvaluated: true },
        "×"
      ),
      { parts: ["0", "×"], draft: null, justEvaluated: false }
    )
  })

  it("normalizes a lone decimal before the operator", () => {
    assert.deepEqual(
      applyCalculatorKey({ parts: [], draft: ".", justEvaluated: false }, "+"),
      { parts: ["0", "+"], draft: null, justEvaluated: false }
    )
  })

  it("gives the last operand back when backspace removes the operator", () => {
    assert.deepEqual(
      applyCalculatorKey(
        { parts: ["1", "+"], draft: null, justEvaluated: false },
        "backspace"
      ),
      { parts: [], draft: "1", justEvaluated: false }
    )
  })

  it("keeps the operation when backspace removes a stored number", () => {
    assert.deepEqual(
      applyCalculatorKey(
        { parts: ["1", "+", "2"], draft: null, justEvaluated: false },
        "backspace"
      ),
      { parts: ["1", "+"], draft: "0", justEvaluated: false }
    )
  })

  it("takes the percent of a finished result that has no draft", () => {
    assert.equal(
      applyCalculatorKey({ parts: [], draft: null, justEvaluated: true }, "%")
        .draft,
      "0"
    )
  })
})

describe("calculatorCommitValue on a state that the keys cannot build", () => {
  it("reads a lone decimal as zero", () => {
    assert.equal(
      calculatorCommitValue({ parts: [], draft: ".", justEvaluated: false }),
      "0"
    )
  })

  it("reads an unreadable operand as zero", () => {
    assert.equal(
      calculatorCommitValue({
        parts: ["abc"],
        draft: null,
        justEvaluated: false,
      }),
      "0"
    )
  })

  it("drops the operator that closes the operation", () => {
    assert.equal(
      calculatorCommitValue({
        parts: ["5", "+"],
        draft: null,
        justEvaluated: false,
      }),
      "5"
    )
  })

  it("stops at a part that is not an operator", () => {
    assert.equal(
      calculatorCommitValue({
        parts: ["5", "+", "3", "4"],
        draft: null,
        justEvaluated: false,
      }),
      "8"
    )
  })
})
