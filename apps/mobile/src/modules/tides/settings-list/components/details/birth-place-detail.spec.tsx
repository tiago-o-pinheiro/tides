import { describe, expect, it, vi } from 'vitest'
import { createElement, useState } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.hoisted(() => { Object.assign(globalThis, { __DEV__: false }) })

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Platform: { OS: 'ios' },
    TurboModuleRegistry: { get: () => null, getEnforcing: () => ({}) },
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => ({
  default: {},
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('../../../../language', () => ({}))

vi.mock('@tides/ui', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

vi.mock('../../../shared/components/place-search', () => ({
  PlaceSearch: (props: Record<string, unknown>) => createElement('PlaceSearch', props),
}))

const mocks = vi.hoisted(() => ({ patch: vi.fn() }))
vi.mock('../../../../../core/services/outbox', () => ({ patchMeOptimistic: mocks.patch }))
vi.mock('../../../shared/hooks/use-birth-place-picker', () => ({
  useBirthPlacePicker: ({ initial }: { initial: unknown }) => {
    const [selected, pickResult] = useState(initial)
    return { selected, pickResult }
  },
}))

vi.mock('../detail-big-value', () => ({
  BigValue: (props: Record<string, unknown>) => createElement('BigValue', props),
}))

vi.mock('../detail-shell', () => ({
  DetailShell: (props: { children?: unknown }) =>
    createElement('DetailShell', {}, props.children as never),
  DetailTitle: (props: { children?: unknown }) =>
    createElement('DetailTitle', {}, props.children as never),
}))

import { BirthPlaceDetail } from './birth-place-detail'
import type { SettingsDetailContext } from './settings-detail.types'
import { authStore, useAuth } from '../../../../../core/services/auth/auth-store'

const StoreDetail = ({ ctx, pendingEnable }: { ctx: SettingsDetailContext; pendingEnable: boolean }) => {
  const { user } = useAuth()
  return createElement(BirthPlaceDetail, { ctx: { ...ctx, user }, pendingEnable })
}

const contextWith = (
  place: { birthPlace: string | null; birthPlaceLat?: number; birthPlaceLng?: number },
  onOpenDetail = vi.fn(),
) =>
  ({
    t: (id: string) => id,
    user: place,
    language: 'en',
    rowSaveState: { isSaving: () => false, track: (_key: string, task: () => Promise<void>) => void task(), failure: { set: vi.fn(), clear: vi.fn() } },
    haze: { show: vi.fn() },
    onBack: vi.fn(),
    onOpenDetail,
  }) as unknown as SettingsDetailContext

const render = (ctx: SettingsDetailContext) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(BirthPlaceDetail, { ctx }))
  })
  return tree
}

describe('[BirthPlaceDetail]', () => {
  it('Given a locked birthplace, should offer removal as the way out rather than a dead end', () => {
    const onOpenDetail = vi.fn()
    const tree = render(
      contextWith(
        { birthPlace: 'Barcelona, Spain', birthPlaceLat: 41.38, birthPlaceLng: 2.17 },
        onOpenDetail,
      ),
    )

    const removal = tree.root.findByType('QuietAction' as never)
    expect(removal.props.label).toBe('you.birth.remove.label')

    act(() => {
      removal.props.onPress()
    })
    expect(onOpenDetail).toHaveBeenCalledWith({ kind: 'birth-remove' })
  })

  it('Given no birthplace yet, should not offer to remove details that were never entered', () => {
    const tree = render(contextWith({ birthPlace: null }))
    expect(tree.root.findAllByType('QuietAction' as never)).toHaveLength(0)
  })
})


describe('birthplace save ownership', () => {
  it.each([false, true])('finishes after the store locks and unmounts the picker (pending: %s)', async (pendingEnable) => {
    let finish!: (value: unknown) => void
    mocks.patch.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve }))
    const onSaved = vi.fn(async () => {})
    const ctx = { ...contextWith({ birthPlace: null }), onPendingBirthStepSaved: onSaved }
    let tree!: TestRenderer.ReactTestRenderer
    act(() => { authStore.setGuest(); tree = TestRenderer.create(createElement(StoreDetail, { ctx, pendingEnable })) })
    act(() => tree.root.findByType('PlaceSearch' as never).props.picker.pickResult({ city: 'Girona', country: 'Spain', lat: 41.98, lng: 2.82 }))
    const saved = { ...ctx.user!, birthPlace: 'Girona, Spain', birthPlaceLat: 41.98, birthPlaceLng: 2.82 }
    act(() => authStore.setAuthed(saved))
    expect(tree.root.findAllByType('PlaceSearch' as never)).toHaveLength(0)
    expect(onSaved).not.toHaveBeenCalled()
    await act(async () => { finish({ status: 'ok', user: saved }); await Promise.resolve() })
    expect(mocks.patch).toHaveBeenLastCalledWith({ birthPlace: saved.birthPlace, birthPlaceLat: saved.birthPlaceLat, birthPlaceLng: saved.birthPlaceLng, ...(pendingEnable ? { astrologyEnabled: false } : {}) })
    if (pendingEnable) expect(onSaved).toHaveBeenCalledExactlyOnceWith(saved)
    else expect(ctx.onBack).toHaveBeenCalledOnce()
    act(() => tree.unmount())
  })
})
