import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const REFERENCE_FILES = ['cielo-semana-1.webp', 'cielo-semana-3.webp'] as const

const referencePath = (file: string): string =>
  fileURLToPath(new URL(`../../../assets/sky-style-refs/${file}`, import.meta.url))

export const loadSkyStyleReferences = (): Promise<Buffer[]> =>
  Promise.all(REFERENCE_FILES.map((file) => readFile(referencePath(file))))
