import { useCallback, useState } from 'react'
import { type TranslationKey } from '@tides/translations'
import { type PasswordRefusal } from '../lib/email-auth-failure'

type PasswordNote = {
  hint: TranslationKey
  appendix: TranslationKey | null
}

const REFUSAL_HINT: Record<
  Exclude<PasswordRefusal, 'too-short'>,
  TranslationKey
> = {
  'too-common': 'auth.email.error.password-too-common',
  'looks-like-email': 'auth.email.error.password-is-email',
}

// The requirement never becomes an error: under the floor the same line gains a
// second sentence, and the other two refusals replace it in the same slot, in
// the same ink.
export const usePasswordNote = (base: TranslationKey) => {
  const [note, setNote] = useState<PasswordNote>({ hint: base, appendix: null })

  const refuse = useCallback(
    (refusal: PasswordRefusal) => {
      if (refusal === 'too-short') {
        setNote({
          hint: 'auth.email.password.floor',
          appendix: 'auth.email.password.floor.appendix',
        })
        return
      }
      setNote({ hint: REFUSAL_HINT[refusal], appendix: null })
    },
    [],
  )

  const reject = useCallback(() => {
    setNote({ hint: 'auth.email.error.password-mismatch', appendix: null })
  }, [])

  const restore = useCallback(() => {
    setNote({ hint: base, appendix: null })
  }, [base])

  return { note, refuse, reject, restore } as const
}
