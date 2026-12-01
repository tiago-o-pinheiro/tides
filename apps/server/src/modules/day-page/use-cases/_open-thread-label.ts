import { hygienicLabel } from '../../insights/use-cases/select-memory-thread-card.use-case'

export const openThreadLabel = (openThread: unknown): string | null => {
  if (openThread === null || typeof openThread !== 'object') return null
  const { label } = openThread as { label?: unknown }
  return typeof label === 'string' ? hygienicLabel(label) : null
}
