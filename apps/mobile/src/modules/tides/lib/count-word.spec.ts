import { describe, expect, it } from 'vitest'
import { countWordKey } from './count-word'

describe('[countWordKey]', () => {
  it('Given fewer than two evenings, should have no word — an archive of one is not an archive', () => {
    expect(countWordKey(0)).toBeNull()
    expect(countWordKey(1)).toBeNull()
  })

  it('Given two through twenty, should name the exact number', () => {
    expect(countWordKey(2)).toBe('notice.gathering.count.2')
    expect(countWordKey(13)).toBe('notice.gathering.count.13')
    expect(countWordKey(20)).toBe('notice.gathering.count.20')
  })

  it('Given a count near a decade anchor, should approximate to that anchor', () => {
    expect(countWordKey(26)).toBe('notice.gathering.count.around.30')
    expect(countWordKey(34)).toBe('notice.gathering.count.around.30')
    expect(countWordKey(60)).toBe('notice.gathering.count.around.60')
    expect(countWordKey(104)).toBe('notice.gathering.count.around.100')
  })

  it('Given a count between anchor windows, should fall back to the band', () => {
    expect(countWordKey(21)).toBe('notice.gathering.count.band.20')
    expect(countWordKey(45)).toBe('notice.gathering.count.band.20')
    expect(countWordKey(55)).toBe('notice.gathering.count.band.50')
    expect(countWordKey(95 + 10)).toBe('notice.gathering.count.band.100')
  })

  it('Given the hundred anchor window, should never contradict the hundred band', () => {
    expect(countWordKey(100)).toBe('notice.gathering.count.around.100')
    expect(countWordKey(104)).toBe('notice.gathering.count.around.100')
    expect(countWordKey(105)).toBe('notice.gathering.count.band.100')
  })

  it('Given any count from two upward, should always resolve a word', () => {
    for (let count = 2; count <= 200; count += 1) {
      expect(countWordKey(count)).not.toBeNull()
    }
  })
})
