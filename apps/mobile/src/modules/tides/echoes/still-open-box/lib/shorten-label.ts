const MAX_LABEL_CHARACTERS = 32

export const shortenLabel = (label: string): string =>
  label.length <= MAX_LABEL_CHARACTERS ? label : `${label.slice(0, MAX_LABEL_CHARACTERS - 1).trimEnd()}…`
