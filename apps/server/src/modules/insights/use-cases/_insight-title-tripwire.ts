const BARE_VERB_TITLE_PATTERN = /\s(está en|is in|és a|está em)\s*$/

export const isBareVerbTitle = (title: string): boolean => BARE_VERB_TITLE_PATTERN.test(title)
