import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Models } from '@tides/models'
import type { PatchMeOutcome } from '../../../../../core/services/outbox/patch-me-optimistic'
import type { SettingsDetailContext } from './settings-detail.types'
import { authStore, useAuth } from '../../../../../core/services/auth/auth-store'

const StoreDetail = ({ ctx, pendingEnable }: { ctx: SettingsDetailContext; pendingEnable: boolean }) => {
  const { user } = useAuth()
  return createElement(BirthDateDetail, { ctx: { ...ctx, user }, pendingEnable })
}

const mocks = vi.hoisted(() => ({ patch: vi.fn<() => Promise<PatchMeOutcome>>() }))
vi.mock('react-native', () => ({ View: 'View', Text: 'Text', StyleSheet: { create: (styles: unknown) => styles } }))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))
vi.mock('../../../../language', () => ({}))
vi.mock('@tides/ui', () => ({  Button: 'Button',
 QuietAction: 'QuietAction' }))
vi.mock('expo-haptics', () => ({ impactAsync: vi.fn(async () => {}), ImpactFeedbackStyle: { Light: 'light' } }))
vi.mock('../../../../../common/components', () => ({}))
vi.mock('../../../../../core/services/outbox', () => ({ patchMeOptimistic: mocks.patch }))
vi.mock('../../../settings-wheel/components/edit-date', () => ({ EditDate: 'DateWheel' }))
vi.mock('../detail-big-value', () => ({ BigValue: 'BigValue' }))
vi.mock('../detail-shell', () => ({
  DetailShell: (props: { children: ReactNode }) => props.children,
  DetailTitle: (props: { children: ReactNode }) => props.children,
}))
import { BirthDateDetail } from './birth-date-detail'

const draftUser = { birthDate: '1990-01-01', astrologyEnabled: false } as Models.User
const mount = () => {
  const onSaved = vi.fn(async () => {})
  const onBack = vi.fn()
  const show = vi.fn()
  const ctx = { user: null, t: (key: string) => key, language: 'es', onBack, onPendingBirthStepSaved: onSaved, haze: { show } } as unknown as SettingsDetailContext
  let tree!: TestRenderer.ReactTestRenderer
  act(() => { tree = TestRenderer.create(createElement(BirthDateDetail, { ctx, pendingEnable: true })) })
  return { tree, onSaved, onBack, show, ctx }
}
beforeEach(() => mocks.patch.mockReset().mockResolvedValue({ status: 'ok', user: draftUser }))

describe('[J.3] deliberate resumable birth date', () => {
  it('does not invent or persist a date on opening or declining setup', () => {
    const view = mount()
    expect(view.tree.root.findByType('Button' as never).props.disabled).toBe(true)
    act(() => view.tree.unmount())
    expect(mocks.patch).not.toHaveBeenCalled()
    expect(view.onSaved).not.toHaveBeenCalled()
  })
  it.each(['ok', 'queued', 'failed'] as const)('keeps intermediate %s date saves from announcing activation', async (status) => {
    mocks.patch.mockResolvedValueOnce(status === 'ok' ? { status, user: draftUser } : status === 'queued' ? { status } : { status, error: new Error('offline') })
    const view = mount()
    act(() => view.tree.root.findByType('DateWheel' as never).props.onDraftChange('1990-01-01'))
    await act(async () => { view.tree.root.findByType('Button' as never).props.onPress(); await Promise.resolve() })
    expect(mocks.patch).toHaveBeenCalledWith({ birthDate: '1990-01-01', astrologyEnabled: false })
    expect(view.show.mock.calls.every(([message]) => message.tone !== 'acknowledged')).toBe(true)
    if (status === 'ok') expect(view.onSaved).toHaveBeenCalledWith(draftUser)
    else expect(view.onSaved).not.toHaveBeenCalled()
    act(() => view.tree.unmount())
  })
  it.each([false, true])('finishes a date save after the store locks and unmounts the editor (pending: %s)', async (pendingEnable) => {
    let finish!: (value: PatchMeOutcome) => void
    mocks.patch.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve }))
    const view = mount()
    act(() => { authStore.setGuest(); view.tree.update(createElement(StoreDetail, { ctx: view.ctx, pendingEnable })) })
    act(() => view.tree.root.findByType('DateWheel' as never).props.onDraftChange('1990-01-01'))
    act(() => view.tree.root.findByType('Button' as never).props.onPress())
    act(() => authStore.setAuthed(draftUser))
    expect(view.tree.root.findAllByType('DateWheel' as never)).toHaveLength(0)
    expect(view.onSaved).not.toHaveBeenCalled()
    await act(async () => { finish({ status: 'ok', user: draftUser }); await Promise.resolve() })
    if (pendingEnable) expect(view.onSaved).toHaveBeenCalledExactlyOnceWith(draftUser)
    else expect(view.onBack).toHaveBeenCalledOnce()
    act(() => view.tree.unmount())
  })
  it('ignores a date response after aborting setup', async () => {
    let finish!: (value: PatchMeOutcome) => void
    mocks.patch.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve }))
    const view = mount()
    act(() => view.tree.root.findByType('DateWheel' as never).props.onDraftChange('1990-01-01'))
    act(() => view.tree.root.findByType('Button' as never).props.onPress())
    act(() => view.tree.unmount())
    await act(async () => { finish({ status: 'ok', user: draftUser }); await Promise.resolve() })
    expect(view.onSaved).not.toHaveBeenCalled()
    expect(view.onBack).not.toHaveBeenCalled()
    expect(view.show).not.toHaveBeenCalled()
  })
})
