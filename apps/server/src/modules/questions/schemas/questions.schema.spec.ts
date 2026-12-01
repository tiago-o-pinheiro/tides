import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'
import { Models } from '@tides/models'
import {
  QuestionAnswer,
  QuestionsState,
  RecordQuestionResponseInput,
} from './questions.schema'

type SchemaNode = {
  type?: string
  properties?: Record<string, SchemaNode>
  items?: SchemaNode
  anyOf?: SchemaNode[]
  allOf?: SchemaNode[]
}

const NUMERIC_TYPES = ['number', 'integer']

const numericPathsIn = (node: SchemaNode, path: string[] = []): string[] => {
  const here = NUMERIC_TYPES.includes(node.type ?? '') ? [path.join('.')] : []
  const fromProperties = Object.entries(node.properties ?? {}).flatMap(([key, child]) =>
    numericPathsIn(child, [...path, key]),
  )
  const fromItems = node.items ? numericPathsIn(node.items, [...path, '[]']) : []
  const fromBranches = [...(node.anyOf ?? []), ...(node.allOf ?? [])].flatMap((branch) =>
    numericPathsIn(branch, path),
  )
  return [...here, ...fromProperties, ...fromItems, ...fromBranches]
}

const answerBearingSchemas = {
  QuestionAnswerChosen: Models.QuestionAnswerChosen,
  QuestionAnswerPassed: Models.QuestionAnswerPassed,
  QuestionAnswer,
  RecordQuestionResponseInput,
  ExportQuestionSetResponse: Models.ExportQuestionSetResponse,
} as const

describe('[questions schema] no number ever describes an answer', () => {
  for (const [name, schema] of Object.entries(answerBearingSchemas)) {
    it(`Given ${name}, should declare no numeric field anywhere in its shape`, () => {
      expect(numericPathsIn(schema as SchemaNode)).toEqual([])
    })
  }

  it('Given QuestionsState, should carry exactly one number and should have named it answeredItemCount', () => {
    expect(numericPathsIn(QuestionsState as SchemaNode)).toEqual(['answeredItemCount'])
  })
})

describe('[questions schema] a passed item is an explicit marker', () => {
  it('Given a passed answer, should validate with no optionId key at all', () => {
    expect(Value.Check(QuestionAnswer, { itemId: 'weight', kind: 'passed' })).toBe(true)
  })

  it('Given an answer whose optionId is null, should reject it rather than accept a value a reader could treat as zero', () => {
    expect(
      Value.Check(QuestionAnswer, { itemId: 'weight', kind: 'answered', optionId: null }),
    ).toBe(false)
  })

  it('Given an answer with no kind, should reject it — a missing key is never how a pass is recorded', () => {
    expect(Value.Check(QuestionAnswer, { itemId: 'weight' })).toBe(false)
  })

  it('Given an answer whose optionId is a number, should reject it', () => {
    expect(
      Value.Check(QuestionAnswer, { itemId: 'weight', kind: 'answered', optionId: 3 }),
    ).toBe(false)
  })

  it('Given a chosen answer with no optionId, should reject it', () => {
    expect(Value.Check(QuestionAnswer, { itemId: 'weight', kind: 'answered' })).toBe(false)
  })
})

describe('[questions schema] the record payload', () => {
  const validPayload = {
    outcome: 'kept',
    itemSetVersion: 'items-1',
    consentVersion: 'consent-1',
    answers: [{ itemId: 'tempo', kind: 'answered', optionId: 'blurred' }],
  }

  it('Given a complete payload, should validate', () => {
    expect(Value.Check(RecordQuestionResponseInput, validPayload)).toBe(true)
  })

  it('Given a payload with no itemSetVersion, should reject it — a row that cannot say which items it answered is unusable for a versioned re-consent', () => {
    const { itemSetVersion: _itemSetVersion, ...withoutVersion } = validPayload
    expect(Value.Check(RecordQuestionResponseInput, withoutVersion)).toBe(false)
  })

  it('Given a payload with no consentVersion, should reject it', () => {
    const { consentVersion: _consentVersion, ...withoutVersion } = validPayload
    expect(Value.Check(RecordQuestionResponseInput, withoutVersion)).toBe(false)
  })

  it('Given an outcome other than kept, should reject it', () => {
    expect(
      Value.Check(RecordQuestionResponseInput, { ...validPayload, outcome: 'partial' }),
    ).toBe(false)
  })

  it('Given a decline on the wire, should reject it — a decline enqueues nothing and has no wire form', () => {
    expect(
      Value.Check(RecordQuestionResponseInput, {
        ...validPayload,
        outcome: 'declined',
        answers: [],
      }),
    ).toBe(false)
  })
})
