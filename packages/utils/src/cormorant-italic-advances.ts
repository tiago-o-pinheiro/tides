/**
 * Advance widths, in font units, read from the shipped
 * `assets/fonts/widget/CormorantGaramond-Italic-Light.ttf`. RemoteViews cannot
 * measure text before it draws and the library's autosize floor is hardcoded
 * to 1sp, so the descriptor's size is fitted in TypeScript against these
 * numbers instead. The drift spec stays beside the font it re-reads, in
 * `apps/mobile/src/modules/widget/cormorant-italic-advances.spec.ts`, and
 * fails if this table or the font ever drifts apart.
 */
export const CORMORANT_ITALIC_UNITS_PER_EM = 1000

export const CORMORANT_ITALIC_WIDEST_ADVANCE = 830

export const CORMORANT_ITALIC_ADVANCES: Readonly<Record<string, number>> = {
  ' ': 234, '!': 219, '"': 315, '#': 433, '$': 367, '%': 517, '&': 747, "'": 127,
  '(': 278, ')': 278, '*': 448, '+': 398, ',': 222, '-': 305, '.': 195, '/': 305,
  '0': 436, '1': 291, '2': 360, '3': 339, '4': 421, '5': 374, '6': 419, '7': 386,
  '8': 440, '9': 419, ':': 195, ';': 222, '<': 407, '=': 468, '>': 407, '?': 295,
  '@': 717, 'A': 599, 'B': 511, 'C': 585, 'D': 606, 'E': 510, 'F': 483, 'G': 630,
  'H': 670, 'I': 301, 'J': 271, 'K': 587, 'L': 494, 'M': 730, 'N': 650, 'O': 650,
  'P': 496, 'Q': 650, 'R': 608, 'S': 460, 'T': 553, 'U': 618, 'V': 591, 'W': 821,
  'X': 579, 'Y': 527, 'Z': 545, '[': 247, '\\': 305, ']': 247, '^': 353, '_': 363,
  '`': 166, 'a': 432, 'b': 430, 'c': 345, 'd': 443, 'e': 339, 'f': 260, 'g': 377,
  'h': 443, 'i': 247, 'j': 237, 'k': 418, 'l': 235, 'm': 674, 'n': 463, 'o': 396,
  'p': 407, 'q': 413, 'r': 336, 's': 298, 't': 294, 'u': 462, 'v': 428, 'w': 616,
  'x': 419, 'y': 440, 'z': 344, '{': 260, '|': 152, '}': 260, '~': 443, 'à': 432,
  'á': 432, 'â': 432, 'ã': 432, 'ä': 432, 'ç': 345, 'è': 339, 'é': 339, 'ê': 339,
  'ë': 339, 'í': 247, 'î': 247, 'ï': 247, 'ñ': 463, 'ó': 396, 'ô': 396, 'õ': 396,
  'ö': 396, 'ù': 462, 'ú': 462, 'û': 462, 'ü': 462, '’': 183, '¡': 220, '¿': 298,
  'ª': 276, 'º': 269, '—': 830, '…': 663, 'À': 599, 'Á': 599, '·': 198, 'ò': 396,
}

export const cormorantItalicWidthDp = (text: string, fontSize: number): number => {
  let units = 0
  for (const character of text) {
    units += CORMORANT_ITALIC_ADVANCES[character] ?? CORMORANT_ITALIC_WIDEST_ADVANCE
  }
  return (units / CORMORANT_ITALIC_UNITS_PER_EM) * fontSize
}

/**
 * The same greedy break Android's own `StaticLayout` performs, so a line budget
 * can be enforced in TypeScript before RemoteViews ever measures the string.
 */
export const cormorantItalicLineCount = (
  text: string,
  fontSize: number,
  availableDp: number,
): number => {
  let lines = 1
  let line = ''
  for (const word of text.split(' ')) {
    const candidate = line === '' ? word : `${line} ${word}`
    if (line === '' || cormorantItalicWidthDp(candidate, fontSize) <= availableDp) {
      line = candidate
      continue
    }
    lines += 1
    line = word
  }
  return lines
}
