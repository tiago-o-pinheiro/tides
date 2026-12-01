import type { QuestionItemDefinition } from './questions.types'

// The count is data. The flow reaches its closing surface when this array is
// exhausted, so removing an entry here is the entire cost of dropping an item —
// no layout, copy, motion or accessibility string changes follow
// (.claude/design/phase-7-questionnaire-spec.md §4.2, §18.2).
// Authored order is content and is never sorted, shuffled or re-balanced.
export const QUESTION_ITEMS: readonly QuestionItemDefinition[] = [
  {
    id: 'tempo',
    promptKey: 'you.questions.item.tempo.prompt',
    options: [
      { id: 'faster', labelKey: 'you.questions.item.tempo.option.faster' },
      { id: 'full', labelKey: 'you.questions.item.tempo.option.full' },
      { id: 'slow-suited', labelKey: 'you.questions.item.tempo.option.slow-suited' },
      { id: 'slow-dragged', labelKey: 'you.questions.item.tempo.option.slow-dragged' },
      { id: 'blurred', labelKey: 'you.questions.item.tempo.option.blurred' },
    ],
  },
  {
    id: 'weight',
    promptKey: 'you.questions.item.weight.prompt',
    options: [
      {
        id: 'walking-into',
        labelKey: 'you.questions.item.weight.option.walking-into',
      },
      { id: 'carrying', labelKey: 'you.questions.item.weight.option.carrying' },
      { id: 'both', labelKey: 'you.questions.item.weight.option.both' },
      { id: 'neither', labelKey: 'you.questions.item.weight.option.neither' },
    ],
  },
  {
    id: 'movement',
    promptKey: 'you.questions.item.movement.prompt',
    options: [
      {
        id: 'one-weather',
        labelKey: 'you.questions.item.movement.option.one-weather',
      },
      {
        id: 'slow-shift',
        labelKey: 'you.questions.item.movement.option.slow-shift',
      },
      {
        id: 'with-surroundings',
        labelKey: 'you.questions.item.movement.option.with-surroundings',
      },
      { id: 'swung', labelKey: 'you.questions.item.movement.option.swung' },
      {
        id: 'unfocused',
        labelKey: 'you.questions.item.movement.option.unfocused',
      },
    ],
  },
  {
    id: 'contact',
    promptKey: 'you.questions.item.contact.prompt',
    options: [
      {
        id: 'all-the-way',
        labelKey: 'you.questions.item.contact.option.all-the-way',
      },
      { id: 'partway', labelKey: 'you.questions.item.contact.option.partway' },
      {
        id: 'at-the-edge',
        labelKey: 'you.questions.item.contact.option.at-the-edge',
      },
      {
        id: 'nothing-recalled',
        labelKey: 'you.questions.item.contact.option.nothing-recalled',
      },
    ],
  },
  {
    id: 'agency',
    promptKey: 'you.questions.item.agency.prompt',
    options: [
      { id: 'living', labelKey: 'you.questions.item.agency.option.living' },
      { id: 'both', labelKey: 'you.questions.item.agency.option.both' },
      { id: 'happened', labelKey: 'you.questions.item.agency.option.happened' },
      {
        id: 'not-thought',
        labelKey: 'you.questions.item.agency.option.not-thought',
      },
    ],
  },
  {
    id: 'legibility',
    promptKey: 'you.questions.item.legibility.prompt',
    options: [
      {
        id: 'close-enough',
        labelKey: 'you.questions.item.legibility.option.close-enough',
      },
      {
        id: 'near-not-it',
        labelKey: 'you.questions.item.legibility.option.near-not-it',
      },
      {
        id: 'not-reached',
        labelKey: 'you.questions.item.legibility.option.not-reached',
      },
    ],
  },
]
