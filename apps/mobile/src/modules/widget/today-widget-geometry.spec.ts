import { describe, expect, it, vi } from 'vitest'
import { widget } from '@tides/styleguide'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

import { resolveTodayWidgetGeometry } from './today-widget-geometry'

const { padding, centre, descriptorType, descriptorGutter } = widget.today

const geometryAt = (width: number, height: number) => resolveTodayWidgetGeometry(width, height)!

describe('[resolveTodayWidgetGeometry]', () => {
  it('Given the narrowest 2×2 widget, should pin the orb centre at 50% / 43% of the padded box, not of the whole plate', () => {
    const geometry = geometryAt(110, 110)

    expect(geometry.orbCentreX).toBeCloseTo(padding + centre.xPct * (110 - 2 * padding), 6)
    expect(geometry.orbCentreY).toBeCloseTo(padding + centre.yPct * (110 - 2 * padding), 6)
    expect(geometry.orbCentreY).toBeLessThan(110 / 2)
  })

  it('Given a canvas centred on the orb, should place its top-left so the drawn centre lands exactly on the pin', () => {
    const geometry = geometryAt(160, 150)

    expect(geometry.orbCanvasLeft + geometry.orbCanvasSize / 2).toBeCloseTo(geometry.orbCentreX, 6)
    expect(geometry.orbCanvasTop + geometry.orbCanvasSize / 2).toBeCloseTo(geometry.orbCentreY, 6)
  })

  it('Given any widget size, should bottom-align the descriptor inside the padded box', () => {
    for (const height of [110, 140, 180, 240]) {
      const geometry = geometryAt(160, height)
      expect(geometry.descriptorTop + geometry.descriptorHeight).toBe(height - padding)
    }
  })

  it('Given the descriptor, should measure against the 8dp gutter rather than the 16dp padding — the exception that lets the longest translation fit', () => {
    const geometry = geometryAt(110, 110)

    expect(geometry.descriptorGutter).toBe(descriptorGutter)
    expect(geometry.descriptorAvailableWidth).toBe(110 - 2 * descriptorGutter)
    expect(geometry.descriptorAvailableWidth).toBeGreaterThan(110 - 2 * padding)
  })

  it('Given the descriptor, should reserve exactly one line of its own line height', () => {
    expect(geometryAt(160, 160).descriptorHeight).toBe(descriptorType.lineHeight)
  })

  it('Given a wider widget, should keep the orb horizontally centred rather than drifting with the padding', () => {
    for (const width of [110, 200, 320]) {
      const geometry = geometryAt(width, 160)
      expect(geometry.orbCentreX).toBeCloseTo(width / 2, 6)
    }
  })
})

describe('[resolveTodayWidgetGeometry] unknown cell size', () => {
  it('Given the 0 the launcher reports before it writes the options bundle, should resolve to no geometry rather than to a tiny one', () => {
    expect(resolveTodayWidgetGeometry(0, 0)).toBeNull()
    expect(resolveTodayWidgetGeometry(0, 110)).toBeNull()
    expect(resolveTodayWidgetGeometry(110, 0)).toBeNull()
  })

  it('Given a negative reported dimension on either axis, should resolve to no geometry — the same unknown, never a smaller cell', () => {
    expect(resolveTodayWidgetGeometry(-110, 110)).toBeNull()
    expect(resolveTodayWidgetGeometry(110, -110)).toBeNull()
    expect(resolveTodayWidgetGeometry(-110, -110)).toBeNull()
  })

  it('Given the smallest cell the provider actually declares, should still resolve — the guard rejects the unknown, not the small', () => {
    expect(resolveTodayWidgetGeometry(widget.today.size, widget.today.size)).not.toBeNull()
  })
})
