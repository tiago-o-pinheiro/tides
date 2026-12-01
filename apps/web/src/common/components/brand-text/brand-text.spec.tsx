import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { BrandText } from './brand-text'
import { splitBrandName } from './split-brand-name'

describe('[BrandText]', () => {
  it('Given copy naming the brand, should mark each mention as not to be translated', () => {
    const html = renderToStaticMarkup(<BrandText>{'In Tides, Tides answers.'}</BrandText>)

    expect(html).toBe('In <span translate="no">Tides</span>, <span translate="no">Tides</span> answers.')
  })

  it('Given copy without the brand, should render the text unchanged', () => {
    expect(renderToStaticMarkup(<BrandText>{'A private journal.'}</BrandText>)).toBe('A private journal.')
  })
})

describe('[splitBrandName]', () => {
  it('Given a sentence starting with the brand, should lead with a brand segment', () => {
    expect(splitBrandName('Tides is a journal')).toEqual([
      { text: 'Tides', isBrand: true },
      { text: ' is a journal', isBrand: false },
    ])
  })
})
