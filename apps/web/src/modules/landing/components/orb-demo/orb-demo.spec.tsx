import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { getMarketingCopy } from '@/content'
import { LOCALES } from '@/core/locale'
import { OrbDemo } from './orb-demo'

const markupFor = (locale: (typeof LOCALES)[number]) =>
  renderToStaticMarkup(<OrbDemo copy={getMarketingCopy(locale).site.hero.orb} />)

describe('[OrbDemo]', () => {
  it.each(LOCALES)('Given %s, should render a labelled group of five radios with the third word checked', (locale) => {
    const markup = markupFor(locale)
    const { legend, words } = getMarketingCopy(locale).site.hero.orb

    expect(markup).toContain(`<legend`)
    expect(markup).toContain(legend)
    expect(markup.match(/type="radio"/g)).toHaveLength(5)
    expect(markup.match(/checked=""/g)).toHaveLength(1)
    expect(markup).toMatch(new RegExp(`aria-live="polite"[^>]*>${words[2]}<`))
  })

  it.each(LOCALES)('Given %s, should name every word for assistive technology and hide the drawing', (locale) => {
    const markup = markupFor(locale)

    for (const word of getMarketingCopy(locale).site.hero.orb.words) expect(markup).toContain(word)
    expect(markup).toContain('aria-hidden="true"')
    expect(markup.match(/<svg[^>]*aria-hidden="true"/g)?.length).toBeGreaterThanOrEqual(1)
  })

  it('Given the server render, should paint five glow layers and five cores without any script', () => {
    const markup = markupFor('en')

    expect(markup.match(/id="orb-glow-\d"/g)).toHaveLength(5)
    expect(markup).not.toContain('<script')
  })

  it('Given the caption, should say it is a preview that saves and sends nothing', () => {
    const { caption, preview } = getMarketingCopy('en').site.hero.orb

    expect(caption).toBe('In Tides, the orb takes the colour and weight of the word you choose.')
    expect(preview).toBe('Preview only. Nothing is saved or sent.')
    expect(markupFor('en')).toContain(preview)
  })
})

describe('[orb-svg styles]', () => {
  it('Given reduced motion, should stop the breath and change words instantly', async () => {
    const css = await readFile(
      path.join(import.meta.dirname, 'orb-svg', 'styles.module.css'),
      'utf8',
    )
    const reduced = css.slice(css.indexOf('prefers-reduced-motion'))

    expect(reduced).toContain('animation: none')
    expect(reduced).toContain('transition: none')
    expect(reduced).toContain('var(--breath-glow-static)')
  })
})
