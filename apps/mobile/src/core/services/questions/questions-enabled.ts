import { type Models } from '@tides/models'

type UserWithFlag = Pick<Models.User, 'questionsEnabled'>

// The flag is the server's, and every client read of it collapses here so the
// unsafe direction has one place to be got wrong rather than four. An absent
// value is the dark state, never a maybe: a signed-out shell, a user cache
// written before the field existed, and a server that never sent it all read as
// off, which is where a mistake has to land while L1 is unanswered.
export const isQuestionsEnabled = (
  user: Partial<UserWithFlag> | null | undefined,
): boolean => user?.questionsEnabled === true
