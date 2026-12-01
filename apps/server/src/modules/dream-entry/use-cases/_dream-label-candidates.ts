import type { AiMemoryBlock } from '../../../services/ai/parse-ai-json'
import { labelCandidates } from '../../day-page/lib/label-candidates'
import { findMention } from '../../day-page/lib/find-mention'

export const dreamLabelCandidates = (text: string, block: AiMemoryBlock) =>
  labelCandidates(text, block).filter(
    (item) => item.kind === 'theme' || findMention(text, item.name!) !== null,
  )
