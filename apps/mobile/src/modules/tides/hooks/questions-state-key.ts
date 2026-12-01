import { type QueryKey } from '@tides/react-kit'

export const questionsStateKey = (userId: string): QueryKey => ['questions', 'state', userId]
