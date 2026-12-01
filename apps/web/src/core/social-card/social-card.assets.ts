import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Locale } from '@/core/locale'

const ASSET_DIRECTORY = path.join(process.cwd(), 'src', 'assets', 'og')

const readAsset = (fileName: string) => readFile(path.join(ASSET_DIRECTORY, fileName))

export type SocialCardAssets = {
  cormorantMedium: ArrayBuffer
  dmSansRegular: ArrayBuffer
  crescentDataUri: string
  screenDataUri: string
}

const toArrayBuffer = (buffer: Buffer): ArrayBuffer =>
  buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer

const toPngDataUri = (buffer: Buffer): string => `data:image/png;base64,${buffer.toString('base64')}`

export const readSocialCardAssets = async (locale: Locale): Promise<SocialCardAssets> => {
  const [cormorant, dmSans, crescent, screen] = await Promise.all([
    readAsset('CormorantGaramond-Medium.og.ttf'),
    readAsset('DMSans-Regular.og.ttf'),
    readAsset('crescent.png'),
    readAsset(`screen-${locale}.png`),
  ])

  return {
    cormorantMedium: toArrayBuffer(cormorant),
    dmSansRegular: toArrayBuffer(dmSans),
    crescentDataUri: toPngDataUri(crescent),
    screenDataUri: toPngDataUri(screen),
  }
}
