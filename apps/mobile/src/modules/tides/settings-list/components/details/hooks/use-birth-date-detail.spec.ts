import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  patchMeOptimistic: vi.fn(() => Promise.resolve({ status: 'ok' as const })),
  impactAsync: vi.fn(() => Promise.resolve()),
  hazeShow: vi.fn(),
}))

vi.mock('expo-haptics', () => ({
  ImpactFeedbackStyle: { Light: 'light' },
  impactAsync: mocks.impactAsync,
}))

vi.mock('../../../../../../core/services/outbox', () => ({
  patchMeOptimistic: mocks.patchMeOptimistic,
}))

vi.mock('../../../../../language', () => ({}))

import { useBirthDateDetail } from './use-birth-date-detail'

const t = ((id: string) => id) as unknown as Parameters<typeof useBirthDateDetail>[0]['t']
const haze = { show: mocks.hazeShow } as unknown as Parameters<typeof useBirthDateDetail>[0]['haze']

describe('[useBirthDateDetail]', () => {
  it('Given a locked birth date, should start anchored', () => {
    let hook: ReturnType<typeof useBirthDateDetail> | undefined
    const Probe = () => {
      hook = useBirthDateDetail({ user: { birthDate: '1992-03-14' } as never, t, haze, onBack: vi.fn() })
      return null
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })
    expect(hook!.reanchorState).toBe('anchored')
    renderer!.unmount()
  })

  it('Given a revisit, should move to editing', () => {
    let hook: ReturnType<typeof useBirthDateDetail> | undefined
    const Probe = () => {
      hook = useBirthDateDetail({ user: { birthDate: '1992-03-14' } as never, t, haze, onBack: vi.fn() })
      return null
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })
    act(() => {
      hook!.actions.onRevisit()
    })
    expect(hook!.reanchorState).toBe('editing')
    renderer!.unmount()
  })

  it('Given an undirtied draft, should stay editing even once armed', () => {
    let hook: ReturnType<typeof useBirthDateDetail> | undefined
    const Probe = () => {
      hook = useBirthDateDetail({ user: { birthDate: '1992-03-14' } as never, t, haze, onBack: vi.fn() })
      return null
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })
    act(() => {
      hook!.actions.onRevisit()
    })
    act(() => {
      hook!.actions.onArm()
    })
    expect(hook!.reanchorState).toBe('editing')
    expect(hook!.isDirty).toBe(false)
    renderer!.unmount()
  })

  it('Given a dirty, armed draft, should move to confirm', () => {
    let hook: ReturnType<typeof useBirthDateDetail> | undefined
    const Probe = () => {
      hook = useBirthDateDetail({ user: { birthDate: '1992-03-14' } as never, t, haze, onBack: vi.fn() })
      return null
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })
    act(() => {
      hook!.actions.onRevisit()
    })
    act(() => {
      hook!.actions.onDraftChange('1993-01-01')
    })
    act(() => {
      hook!.actions.onArm()
    })
    expect(hook!.reanchorState).toBe('confirm')
    renderer!.unmount()
  })

  it('Given a new draft change after arming, should disarm back to editing', () => {
    let hook: ReturnType<typeof useBirthDateDetail> | undefined
    const Probe = () => {
      hook = useBirthDateDetail({ user: { birthDate: '1992-03-14' } as never, t, haze, onBack: vi.fn() })
      return null
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })
    act(() => {
      hook!.actions.onRevisit()
      hook!.actions.onDraftChange('1993-01-01')
      hook!.actions.onArm()
    })
    expect(hook!.reanchorState).toBe('confirm')
    act(() => {
      hook!.actions.onDraftChange('1994-02-02')
    })
    expect(hook!.reanchorState).toBe('editing')
    renderer!.unmount()
  })

  it('Given onReturn, should reset the draft and leave editing', () => {
    let hook: ReturnType<typeof useBirthDateDetail> | undefined
    const Probe = () => {
      hook = useBirthDateDetail({ user: { birthDate: '1992-03-14' } as never, t, haze, onBack: vi.fn() })
      return null
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })
    act(() => {
      hook!.actions.onRevisit()
      hook!.actions.onDraftChange('1993-01-01')
    })
    act(() => {
      hook!.actions.onReturn()
    })
    expect(hook!.reanchorState).toBe('anchored')
    expect(hook!.isDirty).toBe(false)
    renderer!.unmount()
  })

  it('Given a commit, should patch the birth date and go back', async () => {
    let hook: ReturnType<typeof useBirthDateDetail> | undefined
    const onBack = vi.fn()
    const Probe = () => {
      hook = useBirthDateDetail({ user: { birthDate: '1992-03-14' } as never, t, haze, onBack })
      return null
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })
    act(() => {
      hook!.actions.onRevisit()
      hook!.actions.onDraftChange('1993-01-01')
    })
    await act(async () => {
      await hook!.actions.onCommit()
    })
    expect(mocks.patchMeOptimistic).toHaveBeenCalledWith({ birthDate: '1993-01-01' })
    expect(onBack).toHaveBeenCalledTimes(1)
    renderer!.unmount()
  })
})
