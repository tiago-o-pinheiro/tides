const BASE64_URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

const base64UrlOfAscii = (text: string): string => {
  let encoded = ''
  for (let index = 0; index < text.length; index += 3) {
    const first = text.charCodeAt(index)
    const second = index + 1 < text.length ? text.charCodeAt(index + 1) : 0
    const third = index + 2 < text.length ? text.charCodeAt(index + 2) : 0
    const block = (first << 16) | (second << 8) | third
    encoded += BASE64_URL[(block >> 18) & 63]
    encoded += BASE64_URL[(block >> 12) & 63]
    if (index + 1 < text.length) encoded += BASE64_URL[(block >> 6) & 63]
    if (index + 2 < text.length) encoded += BASE64_URL[block & 63]
  }
  return encoded
}

export const dreamCursorAfter = (userId: string, dream: { localDayKey: string; id: string }): string =>
  base64UrlOfAscii(JSON.stringify({ version: 1, userId, localDayKey: dream.localDayKey, id: dream.id }))
