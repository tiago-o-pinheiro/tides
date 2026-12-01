import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { breakpoints } from './theme'

const sourceRoot = fileURLToPath(new URL('.', import.meta.url))

const listFiles = (directory: string): string[] =>
  readdirSync(directory).flatMap((name) => {
    const path = join(directory, name)
    return statSync(path).isDirectory() ? listFiles(path) : [path]
  })

const sourceFiles = listFiles(sourceRoot)
  .filter((path) => !/\.spec\.tsx?$/.test(path))
  .map((path) => ({ name: relative(sourceRoot, path), text: readFileSync(path, 'utf8') }))

const codeFiles = sourceFiles.filter(
  ({ name }) => /\.tsx?$/.test(name) && name !== 'theme.ts' && name !== 'vite-env.d.ts',
)
const stylesheets = sourceFiles.filter(({ name }) => name.endsWith('.css') && name !== 'tokens.css')

const HEX_COLOUR = /#[0-9a-fA-F]{3,8}\b/
const RGB_FUNCTION = /\brgba?\(/
const PIXEL_VALUE = /\b\d+(\.\d+)?px\b/
const LITERAL_DURATION = /\b[1-9]\d*(\.\d+)?m?s\b/

const offendingLines = (text: string, pattern: RegExp, skip: (line: string) => boolean = () => false) =>
  text
    .split('\n')
    .filter((line) => !skip(line) && pattern.test(line))
    .map((line) => line.trim())

const isMediaQuery = (line: string) => line.trim().startsWith('@media')

describe('[styles guard]', () => {
  it('Given any component or module, should carry no colour or pixel value of its own', () => {
    codeFiles.forEach(({ name, text }) => {
      expect(offendingLines(text, HEX_COLOUR), name).toEqual([])
      expect(offendingLines(text, RGB_FUNCTION), name).toEqual([])
      expect(offendingLines(text, PIXEL_VALUE), name).toEqual([])
    })
  })

  it('Given any stylesheet besides tokens.css, should read colours, lengths and durations from tokens', () => {
    expect(stylesheets.length).toBeGreaterThan(0)
    stylesheets.forEach(({ name, text }) => {
      expect(offendingLines(text, HEX_COLOUR), name).toEqual([])
      expect(offendingLines(text, RGB_FUNCTION), name).toEqual([])
      expect(offendingLines(text, PIXEL_VALUE, isMediaQuery), name).toEqual([])
      expect(offendingLines(text, LITERAL_DURATION), name).toEqual([])
    })
  })

  it('Given any stylesheet, should never uppercase text and keep !important to the reduced-motion reset', () => {
    sourceFiles
      .filter(({ name }) => name.endsWith('.css'))
      .forEach(({ name, text }) => {
        expect(offendingLines(text, /text-transform:\s*uppercase/), name).toEqual([])
        if (name !== 'index.css') expect(offendingLines(text, /!important/), name).toEqual([])
      })
  })

  it('Given a media query anywhere, should split phone and desktop at the one breakpoint', () => {
    const phoneEdge = `${breakpoints.desktop - 0.02}px`
    const desktopEdge = `${breakpoints.desktop}px`
    sourceFiles
      .filter(({ name }) => name.endsWith('.css'))
      .flatMap(({ text }) => [...text.matchAll(/@media \((max|min)-width: ([\d.]+px)\)/g)])
      .forEach(([query, edge, width]) => {
        expect(width, query).toBe(edge === 'max' ? phoneEdge : desktopEdge)
      })
  })
})
