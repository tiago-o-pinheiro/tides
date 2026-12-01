import { isEssayTag, type EssayTag } from '@tides/models'

export type ParsedEssayFile =
  | { ok: true; title: string; tags: EssayTag[]; body: string }
  | { ok: false; reason: string }

const FENCE = '---'
const ALLOWED_KEYS = ['title', 'tags'] as const

const refuse = (reason: string): ParsedEssayFile => ({ ok: false, reason })

export const parseEssayFile = (source: string): ParsedEssayFile => {
  const lines = source.replace(/\r\n?/g, '\n').replace(/^﻿/, '').split('\n')
  if (lines[0]?.trim() !== FENCE) return refuse('missing opening frontmatter fence')

  const closingIndex = lines.findIndex((line, index) => index > 0 && line.trim() === FENCE)
  if (closingIndex === -1) return refuse('missing closing frontmatter fence')

  const fields = new Map<string, string>()
  for (const line of lines.slice(1, closingIndex)) {
    if (line.trim() === '') continue
    const separator = line.indexOf(':')
    if (separator === -1) return refuse(`frontmatter line without a key: "${line.trim()}"`)
    const key = line.slice(0, separator).trim()
    if (!(ALLOWED_KEYS as readonly string[]).includes(key)) {
      return refuse(`unknown frontmatter key "${key}"`)
    }
    if (fields.has(key)) return refuse(`duplicate frontmatter key "${key}"`)
    fields.set(key, line.slice(separator + 1).trim())
  }

  const title = fields.get('title') ?? ''
  if (title === '') return refuse('empty title')

  const rawTags = (fields.get('tags') ?? '')
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag !== '')
  if (rawTags.length === 0) return refuse('no tags')

  const unknownTag = rawTags.find((tag) => !isEssayTag(tag))
  if (unknownTag !== undefined) return refuse(`unknown tag "${unknownTag}"`)
  if (new Set(rawTags).size !== rawTags.length) return refuse('duplicate tag')

  const body = lines.slice(closingIndex + 1).join('\n').trim()
  if (body === '') return refuse('empty body')

  return { ok: true, title, tags: rawTags as EssayTag[], body }
}
