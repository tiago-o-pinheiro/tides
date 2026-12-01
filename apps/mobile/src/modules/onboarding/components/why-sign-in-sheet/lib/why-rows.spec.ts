import { describe, expect, it } from 'vitest'
import { whySignInRows } from './why-rows'

describe('[whySignInRows]', () => {
  it('Given Android, should list six rows with the Android bodies', () => {
    const rows = whySignInRows('android')

    expect(rows).toHaveLength(6)
    expect(rows.map((row) => row.bodyKey)).toEqual([
      'signin.why.what.body',
      'signin.why.account.body',
      'signin.why.see.body',
      'signin.why.ai.body',
      'signin.why.mail.body',
      'signin.why.yours.body',
    ])
  })

  it('Given the rows, should carry glyphs that match what each one says', () => {
    expect(whySignInRows('android').map((row) => row.glyph)).toEqual([
      'write',
      'key',
      'person',
      'thread',
      'envelope',
      'letter',
    ])
  })

  it('Given iOS, should swap only the sign-in and AI bodies for the iOS ones', () => {
    const bodyKeys = whySignInRows('ios').map((row) => row.bodyKey)

    expect(bodyKeys).toContain('signin.why.see.body.ios')
    expect(bodyKeys).toContain('signin.why.ai.body.ios')
    expect(bodyKeys).not.toContain('signin.why.see.body')
    expect(bodyKeys).not.toContain('signin.why.ai.body')
    expect(bodyKeys).toHaveLength(6)
  })
})
