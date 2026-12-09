"use client"

import { useState, type ReactNode } from "react"
import {
  CheckIcon,
  CreditCardIcon,
  LandmarkIcon,
  SendIcon,
  TagsIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react"

import { FinanceDateField, FinanceMoneyField } from "@/src/modules/finance"
import {
  agentQuestionAnswerLabel,
  QUESTION_NOT_VIGENT_MESSAGE,
  readAgentQuestionAnswer,
} from "@/src/modules/intelligence/lib/agent/questions/agent-questions"
import type {
  AgentChatQuestion,
  AgentQuestionEntityType,
} from "@/src/modules/intelligence/types/agent-chat.types"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireTitle,
} from "@/src/shared/components/ai-elements/questionnaire"
import { Button } from "@/src/shared/components/ui/button"
import { Item } from "@/src/shared/components/ui/item"

const ENTITY_ICON: Record<AgentQuestionEntityType, LucideIcon> = {
  account: WalletIcon,
  card: CreditCardIcon,
  category: TagsIcon,
  institution: LandmarkIcon,
}

function QuestionCard({
  children,
  labelledBy,
}: {
  children: ReactNode
  labelledBy: string
}) {
  return (
    <Item
      variant="outline"
      aria-live="polite"
      aria-labelledby={labelledBy}
      className="flex-col items-stretch gap-2 rounded-2xl bg-card/90 p-3 shadow-sm"
    >
      {children}
    </Item>
  )
}

function AnsweredQuestion({ question }: { question: AgentChatQuestion }) {
  const answer = agentQuestionAnswerLabel(question)

  return (
    <QuestionCard labelledBy={`question-${question.id}`}>
      <p id={`question-${question.id}`} className="text-[13.5px] font-medium">
        {question.prompt}
      </p>
      <p className="flex min-w-0 items-start gap-1.5 text-[12.5px] text-muted-foreground">
        <CheckIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
        <span className="min-w-0 wrap-break-word">
          {answer === null ? "Respondida" : `Respondiste: ${answer}`}
        </span>
      </p>
    </QuestionCard>
  )
}

function ClosedQuestion({ question }: { question: AgentChatQuestion }) {
  return (
    <QuestionCard labelledBy={`question-${question.id}`}>
      <p id={`question-${question.id}`} className="text-[13.5px] font-medium">
        {question.prompt}
      </p>
      <p className="text-[12.5px] text-muted-foreground">
        {QUESTION_NOT_VIGENT_MESSAGE}
      </p>
    </QuestionCard>
  )
}

/**
 * Control con el que se responde: las opciones del back, el campo de monto o el
 * selector de fecha de los formularios, y el texto libre cuando lo permite.
 */
function QuestionAnswerField({
  question,
  chosen,
  free,
  disabled,
  onChoose,
  onFreeChange,
  onSubmit,
}: {
  question: AgentChatQuestion
  chosen: string
  free: string
  disabled: boolean
  onChoose: (value: string) => void
  onFreeChange: (value: string) => void
  onSubmit: () => void
}) {
  const EntityIcon = question.entityType
    ? ENTITY_ICON[question.entityType]
    : null

  return (
    <>
      {question.options.length > 0 ? (
        <QuestionnaireChoices>
          {question.options.map((option) => (
            <QuestionnaireChoice
              key={option.value}
              value={option.value}
              checked={chosen === option.value}
              disabled={disabled}
              onChange={() => onChoose(option.value)}
              className="items-center"
            >
              {EntityIcon ? (
                <EntityIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
              ) : null}
              {option.label}
            </QuestionnaireChoice>
          ))}
        </QuestionnaireChoices>
      ) : null}

      {question.allowFreeText ? (
        <QuestionFreeField
          question={question}
          free={free}
          disabled={disabled}
          onFreeChange={onFreeChange}
          onSubmit={onSubmit}
        />
      ) : null}
    </>
  )
}

function QuestionFreeField({
  question,
  free,
  disabled,
  onFreeChange,
  onSubmit,
}: {
  question: AgentChatQuestion
  free: string
  disabled: boolean
  onFreeChange: (value: string) => void
  onSubmit: () => void
}) {
  if (question.kind === "amount") {
    return (
      <FinanceMoneyField
        amount={free}
        onAmountChange={onFreeChange}
        onAmountCommit={onFreeChange}
        label="Monto"
        variant="compact"
        calculatorKey={question.id}
        disabled={disabled}
      />
    )
  }

  if (question.kind === "date") {
    return (
      <FinanceDateField
        label="Fecha"
        value={free}
        onChange={onFreeChange}
        disabled={disabled}
      />
    )
  }

  return (
    <QuestionnaireInput
      value={free}
      onChange={(event) => onFreeChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault()
          onSubmit()
        }
      }}
      placeholder="Escribe la respuesta"
      disabled={disabled}
    />
  )
}

function AgentQuestionForm({
  question,
  disabled,
  onAnswer,
}: {
  question: AgentChatQuestion
  disabled: boolean
  onAnswer: (input: { questionId: string; answer: string }) => void
}) {
  const locale = useFormatLocale()
  const [chosen, setChosen] = useState("")
  const [free, setFree] = useState("")
  const [error, setError] = useState<string | null>(null)

  function submit() {
    const validated = readAgentQuestionAnswer({
      question,
      value: chosen || free,
      locale,
    })
    if (!validated.ok) {
      setError(validated.error)
      return
    }
    setError(null)
    onAnswer({ questionId: question.id, answer: validated.answer })
  }

  return (
    <QuestionCard labelledBy={`question-${question.id}`}>
      <Questionnaire className="gap-2.5">
        <QuestionnaireItem name={question.field}>
          <QuestionnaireTitle
            id={`question-${question.id}`}
            className="text-[13.5px]"
          >
            {question.prompt}
          </QuestionnaireTitle>

          <QuestionAnswerField
            question={question}
            chosen={chosen}
            free={free}
            disabled={disabled}
            onChoose={(value) => {
              setChosen(value)
              setFree("")
              setError(null)
            }}
            onFreeChange={(value) => {
              setFree(value)
              setChosen("")
              setError(null)
            }}
            onSubmit={submit}
          />

          {error ? (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          ) : null}

          <QuestionnaireActions>
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <Button
              type="button"
              size="sm"
              onClick={submit}
              disabled={disabled}
            >
              <SendIcon aria-hidden="true" />
              Responder
            </Button>
          </QuestionnaireActions>
        </QuestionnaireItem>
      </Questionnaire>
    </QuestionCard>
  )
}

/**
 * La pregunta del agente en el mensaje: se responde con un toque y queda de solo
 * lectura cuando ya se contestó o cuando el usuario escribió algo después.
 */
export function AgentQuestion({
  question,
  answerable,
  disabled,
  onAnswer,
}: {
  question: AgentChatQuestion
  answerable: boolean
  disabled: boolean
  onAnswer: (input: { questionId: string; answer: string }) => void
}) {
  if (question.status === "ANSWERED") {
    return <AnsweredQuestion question={question} />
  }
  if (!answerable) {
    return <ClosedQuestion question={question} />
  }
  return (
    <AgentQuestionForm
      question={question}
      disabled={disabled}
      onAnswer={onAnswer}
    />
  )
}
