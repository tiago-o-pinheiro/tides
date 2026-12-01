import { describe, expect, it } from 'vitest'
import { choosePopoverAlignment } from './popover-alignment'

describe('[choosePopoverAlignment]', () => {
  it('Given room to the right, should open from the start of the label', () => {
    expect(choosePopoverAlignment({ left: 16, right: 90 }, 390, 280, 16)).toBe('start')
  })

  it('Given a label near the right edge, should open back from its end', () => {
    expect(choosePopoverAlignment({ left: 210, right: 330 }, 390, 280, 16)).toBe('end')
  })

  it('Given no room either way, should centre on the screen', () => {
    expect(choosePopoverAlignment({ left: 150, right: 200 }, 390, 280, 16)).toBe('center')
  })
})
