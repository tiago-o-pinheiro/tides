import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { SUPPORTED_LOCALES, dictionaries, type SupportedLocale, type TranslationKey } from '@tides/translations'

const platform = vi.hoisted(() => ({ OS: 'ios' }))
const profile = vi.hoisted(() => ({ fresh: true, aiReflectionsEnabled: true }))
const copy = vi.hoisted(() => ({ locale: null as SupportedLocale | null }))
vi.mock('@tides/styleguide', () => ({ spacing: { 4: 16, 6: 24, 13: 52 } }))
vi.mock('@tides/ui', () => ({
  Button: ({ label, onPress, disabled }: { label: string; onPress: () => void; disabled: boolean }) =>
    createElement('Button', { label, onPress, disabled }),
  Plate: ({ children }: { children: ReactNode }) => createElement('Plate', null, children),
}))
const mocks = vi.hoisted(() => ({
  readChoice: vi.fn<(_userId: string) => Promise<boolean | null>>(async () => null),
  markChoice: vi.fn<(_userId: string, _allowed: boolean) => Promise<void>>(async () => {}),
  patchMe: vi.fn<(_body: { aiReflectionsEnabled: boolean }) => Promise<unknown>>(async () => ({})),
}))

vi.mock('react-native', () => ({
  Platform: platform,
  StyleSheet: { create: (value: unknown) => value },
  View: ({ children, style }: { children?: ReactNode; style?: unknown }) => createElement('View', { style }, children),
}))
vi.mock('../../common/components', () => ({}))
vi.mock('../../modules/onboarding/components', () => ({
  OnbHeading: ({ children }: { children: ReactNode }) => createElement('Heading', null, children),
  OnbSubhead: ({ children, role }: { children: ReactNode; role?: string }) => createElement('Subhead', { role }, children),
  PairedFooter: ({ children }: { children: ReactNode }) => createElement('Footer', null, children),
  ScreenScaffold: ({ heading, sub, footer, children }: { heading: ReactNode; sub: ReactNode; footer: ReactNode; children: ReactNode }) =>
    createElement('Screen', null, heading, sub, children, footer),
}))
vi.mock('../../modules/language', () => ({
  useTranslate: () => (key: string) => {
    if (copy.locale) return dictionaries[copy.locale][key as TranslationKey]
    return key === 'onboarding.ai-permission.body' ? 'first paragraph\n\nsecond paragraph' : key
  },
}))
vi.mock('../../modules/tides/you-edits/patch-me', () => ({ patchMe: mocks.patchMe }))
vi.mock('../services/auth', () => ({
  useAuth: () => ({ user: { id: 'user-1', aiReflectionsEnabled: profile.aiReflectionsEnabled }, profileFresh: profile.fresh }),
}))
vi.mock('../services/prefs/ios-ai-permission', () => ({
  readIosAiPermissionChoice: mocks.readChoice,
  markIosAiPermissionChoice: mocks.markChoice,
  subscribeIosAiPermissionChoice: () => () => {},
}))
vi.mock('./boot-waiting-view', () => ({
  BootWaitingView: () => createElement('Waiting'),
}))

import { IosAiPermissionGate } from './ios-ai-permission-gate'

const renderGate = async (userId = 'user-1') => {
  let renderer!: TestRenderer.ReactTestRenderer
  await act(async () => {
    renderer = TestRenderer.create(
      createElement(IosAiPermissionGate, { userId, children: createElement('Journal') }),
    )
  })
  return renderer
}

const choose = async (renderer: TestRenderer.ReactTestRenderer, label: string) => {
  const button = renderer.root.findAll((node) => String(node.type) === 'Button').find((node) => node.props.label === label)
  expect(button).toBeDefined()
  await act(async () => {
    button!.props.onPress()
  })
}

describe('[IosAiPermissionGate]', () => {
  beforeEach(() => {
    platform.OS = 'ios'
    copy.locale = null
    profile.fresh = true
    profile.aiReflectionsEnabled = true
    mocks.readChoice.mockReset().mockResolvedValue(null)
    mocks.markChoice.mockReset().mockResolvedValue(undefined)
    mocks.patchMe.mockReset().mockImplementation(async (body) => {
      profile.aiReflectionsEnabled = body.aiReflectionsEnabled
      return { id: 'user-1' }
    })
  })

  it('Given the gate is shown, should lead with the benefit and keep the disclosure in a Plate as two paragraphs', async () => {
    const renderer = await renderGate()
    const text = (type: string) =>
      renderer.root.findAll((node) => String(node.type) === type)

    expect(text('Heading')[0]?.children).toContain('onboarding.ai.title')
    expect(text('Subhead')[0]?.children).toContain('onboarding.ai.benefit')
    const plate = text('Plate')[0]
    expect(plate).toBeDefined()
    expect(
      plate?.findAll((node) => String(node.type) === 'Subhead').map((node) => node.children[0]),
    ).toEqual(['first paragraph', 'second paragraph'])
  })

  it('Given the gate is shown, should set the benefit in the benefit face and the paragraphs inside the plate inset only', async () => {
    const renderer = await renderGate()
    const plate = renderer.root.findAll((node) => String(node.type) === 'Plate')[0]
    const subheads = renderer.root.findAll((node) => String(node.type) === 'Subhead')

    expect(subheads[0]?.props.role).toBe('benefit')
    expect(plate?.findAll((node) => String(node.type) === 'Subhead').map((node) => node.props.role)).toEqual([
      'disclosure',
      'disclosure',
    ])
    expect(plate?.findAll((node) => String(node.type) === 'View')[0]?.props.style).toEqual({ gap: 16 })
  })

  it.each(SUPPORTED_LOCALES)('Given the %s copy, should render the benefit and disclosure byte-identical to the source strings', async (locale) => {
    copy.locale = locale
    const renderer = await renderGate()
    const plate = renderer.root.findAll((node) => String(node.type) === 'Plate')[0]
    const benefit = renderer.root.findAll((node) => String(node.type) === 'Subhead')[0]
    const disclosure = plate
      ?.findAll((node) => String(node.type) === 'Subhead')
      .map((node) => node.children[0])
      .join('\n\n')

    expect(benefit?.children[0]).toBe(dictionaries[locale]['onboarding.ai.benefit'])
    expect(disclosure).toBe(dictionaries[locale]['onboarding.ai-permission.body'])
  })

  it('holds an existing account outside the journal until it explicitly allows AI', async () => {
    const renderer = await renderGate()
    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(0)
    expect(mocks.readChoice).toHaveBeenCalledWith('user-1')

    await choose(renderer, 'onboarding.ai-permission.allow')

    expect(mocks.patchMe).toHaveBeenCalledWith({ aiReflectionsEnabled: true })
    expect(mocks.markChoice).toHaveBeenCalledWith('user-1', true)
    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(1)
  })

  it('saves a decline before opening the journal', async () => {
    const renderer = await renderGate()
    await choose(renderer, 'onboarding.ai-permission.decline')

    expect(mocks.patchMe).toHaveBeenCalledWith({ aiReflectionsEnabled: false })
    expect(mocks.markChoice).toHaveBeenCalledWith('user-1', false)
    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(1)
  })

  it('keeps the journal closed and the choice retryable if the server write fails', async () => {
    mocks.patchMe.mockRejectedValueOnce(new Error('network'))
    const renderer = await renderGate()
    await choose(renderer, 'onboarding.ai-permission.decline')

    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(0)
    expect(mocks.markChoice).not.toHaveBeenCalled()
    expect(renderer.root.findAll((node) => String(node.type) === 'Subhead').some((node) =>
      node.children.includes('onboarding.ai-permission.save-failed'))).toBe(true)

    await choose(renderer, 'onboarding.ai-permission.decline')
    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(1)
  })

  it('opens for an account that already answered on this iPhone', async () => {
    mocks.readChoice.mockResolvedValue(true)
    const renderer = await renderGate()
    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(1)
    expect(mocks.patchMe).not.toHaveBeenCalled()
  })

  it.each([true, false])('holds a prior allow behind a stale cached profile (%s) until server reconciliation', async (cachedEnabled) => {
    mocks.readChoice.mockResolvedValue(true)
    profile.fresh = false
    profile.aiReflectionsEnabled = cachedEnabled
    const renderer = await renderGate()
    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(0)

    profile.fresh = true
    profile.aiReflectionsEnabled = false
    await act(async () => {
      renderer.update(createElement(IosAiPermissionGate, {
        userId: 'user-1',
        children: createElement('Journal'),
      }))
    })
    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(0)

    await choose(renderer, 'onboarding.ai-permission.allow')
    expect(mocks.patchMe).toHaveBeenCalledWith({ aiReflectionsEnabled: true })
    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(1)
  })

  it('keeps a prior decline only while the fresh server preference is still off', async () => {
    mocks.readChoice.mockResolvedValue(false)
    profile.aiReflectionsEnabled = false
    const renderer = await renderGate()
    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(1)
  })

  it('asks again if another device enabled AI after this iPhone declined', async () => {
    mocks.readChoice.mockResolvedValue(false)
    profile.aiReflectionsEnabled = true
    const renderer = await renderGate()
    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(0)
    expect(renderer.root.findAll((node) => String(node.type) === 'Button')).toHaveLength(2)
  })

  it('lets a prior decline be reaffirmed after an offline launch without a restart', async () => {
    mocks.readChoice.mockResolvedValue(false)
    profile.fresh = false
    profile.aiReflectionsEnabled = false
    mocks.patchMe.mockRejectedValueOnce(new Error('offline'))
    const renderer = await renderGate()
    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(0)

    await choose(renderer, 'onboarding.ai-permission.decline')
    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(0)

    await choose(renderer, 'onboarding.ai-permission.decline')
    expect(mocks.patchMe).toHaveBeenCalledTimes(2)
    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(1)
  })

  it('does not ask or patch on Android', async () => {
    platform.OS = 'android'
    const renderer = await renderGate()
    expect(renderer.root.findAll((node) => String(node.type) === 'Journal')).toHaveLength(1)
    expect(mocks.readChoice).not.toHaveBeenCalled()
    expect(mocks.patchMe).not.toHaveBeenCalled()
  })
})
