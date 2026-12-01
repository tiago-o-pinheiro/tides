import { type TranslationKey } from '@tides/translations'

const STANZA_KEYS: readonly TranslationKey[] = [
  'paywall.stanza.1',
  'paywall.stanza.2',
  'paywall.stanza.4',
  'paywall.stanza.5',
]

const STANZA_KEYS_LAYER_OFF: readonly TranslationKey[] = [
  'paywall.stanza.layerOff.1',
  'paywall.stanza.layerOff.2',
  'paywall.stanza.layerOff.3',
]

export const paywallStanzaKeys = (astrologyEnabled: boolean): readonly TranslationKey[] =>
  astrologyEnabled ? STANZA_KEYS : STANZA_KEYS_LAYER_OFF
