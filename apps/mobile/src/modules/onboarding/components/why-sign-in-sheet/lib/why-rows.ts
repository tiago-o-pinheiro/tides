import type { ChromeGlyphName } from '@tides/ui'
import type { TranslationKey } from '@tides/translations'

export type WhyRow = {
  glyph: ChromeGlyphName
  titleKey: TranslationKey
  bodyKey: TranslationKey
}

export const whySignInRows = (platform: 'ios' | 'android'): readonly WhyRow[] => {
  const isIOS = platform === 'ios'
  return [
    { glyph: 'write', titleKey: 'signin.why.what.title', bodyKey: 'signin.why.what.body' },
    { glyph: 'key', titleKey: 'signin.why.account.title', bodyKey: 'signin.why.account.body' },
    {
      glyph: 'person',
      titleKey: 'signin.why.see.title',
      bodyKey: isIOS ? 'signin.why.see.body.ios' : 'signin.why.see.body',
    },
    {
      glyph: 'thread',
      titleKey: 'signin.why.ai.title',
      bodyKey: isIOS ? 'signin.why.ai.body.ios' : 'signin.why.ai.body',
    },
    { glyph: 'envelope', titleKey: 'signin.why.mail.title', bodyKey: 'signin.why.mail.body' },
    { glyph: 'letter', titleKey: 'signin.why.yours.title', bodyKey: 'signin.why.yours.body' },
  ]
}
