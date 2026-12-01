const ESSAY_ACTION_PATH = /(\/essays\/)[^/?#\s]+(\/(?:pin|dismiss)(?=[/?#\s]|$))/g
const DREAM_ENTRY_PATH = /(\/dreams\/)[^/?#\s]+(?=[/?#\s]|$)/g
const PAGING_CURSOR_PARAM = /(?<=^|[?&\s])(cursor=)[^&#\s]*/g

export const redactPrivateRouteIds = (text: string): string =>
  text.replace(ESSAY_ACTION_PATH, '$1:id$2')
    .replace(DREAM_ENTRY_PATH, '$1:id')
    .replace(PAGING_CURSOR_PARAM, '$1[redacted]')
