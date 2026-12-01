import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { selectEchoesImpression } from '../lib/select-echoes-impression'
import { selectYouImpression } from '../lib/select-you-impression'
import { usePinnedImpression } from './use-pinned-impression'

const impression = (
  key: string,
  state: Models.AwarenessImpressionState,
): Models.AwarenessImpression => ({
  key,
  sentence: { template: 'shift.heavier' },
  evidence: { count: 3, since: '2026-10-04' },
  state,
  group: 'shifting',
})

const viewOf = (impressions: readonly Models.AwarenessImpression[]): Models.AwarenessView => ({
  impressions: [...impressions],
  setAside: [],
  echoes: { key: 'after' },
  enabled: true,
  consent: 'granted',
  offerable: true,
})

const mount = (view: Models.AwarenessView, isBusy: boolean, select = selectYouImpression) => {
  let shown: Models.AwarenessImpression | null = null
  const Probe = (props: { view: Models.AwarenessView; busy: boolean }) => {
    shown = usePinnedImpression(props.view, props.busy, select)
    return null
  }
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(Probe, { view, busy: isBusy }))
  })
  const rendered = tree as unknown as TestRenderer.ReactTestRenderer
  return {
    shownKey: () => (shown as Models.AwarenessImpression | null)?.key ?? null,
    set: (next: Models.AwarenessView, busy: boolean) =>
      act(() => rendered.update(createElement(Probe, { view: next, busy }))),
  }
}

describe('[usePinnedImpression]', () => {
  it('Given nothing is running, should show the first unverified impression', () => {
    const { shownKey } = mount(viewOf([impression('a', 'confirmed'), impression('b', 'unverified')]), false)

    expect(shownKey()).toBe('b')
  })

  it('Given an answer is running, should keep the same impression when the view makes another one first', () => {
    const { shownKey, set } = mount(viewOf([impression('a', 'unverified'), impression('b', 'unverified')]), false)

    set(viewOf([impression('a', 'confirmed'), impression('b', 'unverified')]), true)

    expect(shownKey()).toBe('a')
  })

  it('Given an answer is running and the view drops the impression, should keep showing it', () => {
    const { shownKey, set } = mount(viewOf([impression('a', 'unverified'), impression('b', 'unverified')]), false)

    set(viewOf([impression('b', 'unverified')]), true)

    expect(shownKey()).toBe('a')
  })

  it('Given the answer has ended, should pick again from the view', () => {
    const { shownKey, set } = mount(viewOf([impression('a', 'unverified'), impression('b', 'unverified')]), false)
    set(viewOf([impression('a', 'confirmed'), impression('b', 'unverified')]), true)

    set(viewOf([impression('a', 'confirmed'), impression('b', 'unverified')]), false)

    expect(shownKey()).toBe('b')
  })

  it('Given the Echoes selector, should show the daily pick and never another impression', () => {
    const view = viewOf([impression('a', 'unverified'), impression('after', 'unverified')])

    expect(mount(view, false, selectEchoesImpression).shownKey()).toBe('after')
  })

  it('Given the Echoes selector and a stale key, should show none rather than a different impression', () => {
    const view = { ...viewOf([impression('a', 'unverified')]), echoes: { key: 'gone' } }

    expect(mount(view, false, selectEchoesImpression).shownKey()).toBeNull()
  })

  it('Given the Echoes selector and an answer running, should hold the impression the person was answering', () => {
    const { shownKey, set } = mount(viewOf([impression('after', 'unverified')]), false, selectEchoesImpression)

    set({ ...viewOf([impression('after', 'set-aside')]), echoes: { key: 'after' } }, true)

    expect(shownKey()).toBe('after')
  })

  it('Given no impressions, should show none', () => {
    const { shownKey } = mount(viewOf([]), false)

    expect(shownKey()).toBeNull()
  })
})
