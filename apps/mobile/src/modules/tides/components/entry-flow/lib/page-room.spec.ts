import { describe, expect, it } from 'vitest'
import { pageRoomOf } from './page-room'

describe('[pageRoomOf]', () => {
  it('Given most of the page still free, should say nothing at all', () => {
    expect(pageRoomOf(1200, 5000)).toBeNull()
  })

  it('Given the last tenth of the page, should note that little room is left', () => {
    expect(pageRoomOf(4500, 5000)).toBe('nearing')
    expect(pageRoomOf(4999, 5000)).toBe('nearing')
  })

  it('Given the limit reached, should say the page is full', () => {
    expect(pageRoomOf(5000, 5000)).toBe('full')
  })

  it('Given a joined page longer than the limit, should say it does not fit rather than call it full', () => {
    expect(pageRoomOf(5001, 5000)).toBe('over')
    expect(pageRoomOf(10002, 5000)).toBe('over')
  })
})
