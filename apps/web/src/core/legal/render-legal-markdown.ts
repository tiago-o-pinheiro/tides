import { Marked, type Tokens } from 'marked'
import { APP_NAME } from '@/core/constants'
import { createSlugAllocator } from './slugify-heading'

const isExternal = (href: string): boolean => /^https?:\/\//i.test(href)

const escapeAttribute = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const escapeText = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const wrapBrandName = (escapedText: string): string =>
  escapedText.split(APP_NAME).join(`<span translate="no">${APP_NAME}</span>`)

const wrapTablesInScroller = (html: string): string =>
  html.replace(/<table[\s\S]*?<\/table>/g, (table) => `<div class="legal-table-scroll" tabindex="0">${table}</div>`)

const createLegalMarked = (options: { breaks: boolean }): Marked => {
  const allocateSlug = createSlugAllocator()
  const marked = new Marked({ gfm: true, async: false, breaks: options.breaks })

  marked.use({
    hooks: {
      postprocess: wrapTablesInScroller,
    },
    renderer: {
      html: () => '',
      text(token: Tokens.Text | Tokens.Escape) {
        if ('tokens' in token && token.tokens) return this.parser.parseInline(token.tokens)
        const escaped = 'escaped' in token && token.escaped ? token.text : escapeText(token.text)
        return wrapBrandName(escaped)
      },
      heading(token: Tokens.Heading) {
        const content = this.parser.parseInline(token.tokens)
        if (token.depth !== 2 && token.depth !== 3) {
          return `<h${token.depth}>${content}</h${token.depth}>\n`
        }
        const slug = allocateSlug(token.text)
        return `<h${token.depth} id="${escapeAttribute(slug)}">${content}</h${token.depth}>\n`
      },
      list(token: Tokens.List) {
        const tag = token.ordered ? 'ol' : 'ul'
        const start = token.ordered && token.start !== 1 ? ` start="${token.start}"` : ''
        const items = token.items.map((item) => this.listitem(item)).join('')
        return `<${tag}${start} role="list">\n${items}</${tag}>\n`
      },
      link(token: Tokens.Link) {
        const content = this.parser.parseInline(token.tokens)
        const title = token.title ? ` title="${escapeAttribute(token.title)}"` : ''
        const external = isExternal(token.href) ? ' rel="noopener"' : ''
        return `<a href="${escapeAttribute(token.href)}"${title}${external}>${content}</a>`
      },
    },
  })

  return marked
}

export const renderLegalMarkdown = (markdown: string): string =>
  createLegalMarked({ breaks: false }).parse(markdown) as string

export const renderLegalColophon = (markdown: string): string =>
  createLegalMarked({ breaks: true }).parseInline(markdown) as string
