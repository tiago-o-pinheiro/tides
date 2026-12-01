import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useContext } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  initial: { scheme: 'dark' as 'dark' | 'light', isPinned: false },
  setColorScheme: vi.fn(),
  writeThemePreference: vi.fn(),
}))

vi.mock('react-native', () => ({
  Appearance: { setColorScheme: mocks.setColorScheme },
  StatusBar: (props: Record<string, unknown>) => createElement('StatusBar', props),
}))

vi.mock('./theme-preference-store', () => ({
  resolveInitialTheme: () => mocks.initial,
  writeThemePreference: mocks.writeThemePreference,
}))

vi.mock('@tides/ui/theme', async () => {
  const { createContext } = await import('react')
  const SchemeContext = createContext('dark')
  return {
    ThemeProvider: ({ scheme, children }: { scheme: string; children: unknown }) =>
      createElement(SchemeContext.Provider, { value: scheme }, children as never),
    SchemeContext,
  }
})

import * as ui from '@tides/ui/theme'
import { ThemePreferenceContext } from '../../services/theme-preference'
import { ThemeHost } from './theme-host'

const SchemeContext = (ui as unknown as { SchemeContext: React.Context<string> }).SchemeContext

const mount = () => {
  const seen: { scheme: string | null; choose: ((scheme: 'dark' | 'light') => void) | null } = {
    scheme: null,
    choose: null,
  }
  const Probe = () => {
    seen.scheme = useContext(SchemeContext)
    seen.choose = useContext(ThemePreferenceContext).chooseScheme
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(ThemeHost, null, createElement(Probe)))
  })
  return { seen, renderer }
}

describe('[ThemeHost]', () => {
  beforeEach(() => {
    mocks.initial = { scheme: 'dark', isPinned: false }
    mocks.setColorScheme.mockClear()
    mocks.writeThemePreference.mockReset()
  })

  it('Given no choice was ever made, should render Dark with light status icons and leave the colour scheme alone', () => {
    const { seen, renderer } = mount()

    expect(seen.scheme).toBe('dark')
    expect(renderer.root.findByType('StatusBar' as never).props.barStyle).toBe('light-content')
    expect(mocks.setColorScheme).not.toHaveBeenCalled()
  })

  it('Given the system is Light and no choice was made, should still hold dark status icons for a covered screen to return to', () => {
    mocks.initial = { scheme: 'light', isPinned: false }
    const { renderer } = mount()

    expect(renderer.root.findByType('StatusBar' as never).props.barStyle).toBe('dark-content')
    expect(mocks.setColorScheme).not.toHaveBeenCalled()
  })

  it('Given a stored Light choice, should render Light on the first frame with dark status icons', () => {
    mocks.initial = { scheme: 'light', isPinned: true }
    const { seen, renderer } = mount()

    expect(seen.scheme).toBe('light')
    expect(renderer.root.findByType('StatusBar' as never).props.barStyle).toBe('dark-content')
    expect(mocks.setColorScheme).toHaveBeenCalledWith('light')
  })

  it('Given the person chooses Light and then Dark, should repaint live both ways and remember each choice', () => {
    const { seen, renderer } = mount()

    act(() => seen.choose!('light'))
    expect(seen.scheme).toBe('light')
    expect(mocks.writeThemePreference).toHaveBeenLastCalledWith('light')
    expect(mocks.setColorScheme).toHaveBeenLastCalledWith('light')

    act(() => seen.choose!('dark'))
    expect(seen.scheme).toBe('dark')
    expect(mocks.writeThemePreference).toHaveBeenLastCalledWith('dark')
    expect(renderer.root.findByType('StatusBar' as never).props.barStyle).toBe('light-content')
  })

  it('Given the choice cannot be written, should still repaint for this session', () => {
    mocks.writeThemePreference.mockImplementation(() => {
      throw new Error('disk full')
    })
    const { seen } = mount()

    act(() => seen.choose!('light'))
    expect(seen.scheme).toBe('light')
  })
})
