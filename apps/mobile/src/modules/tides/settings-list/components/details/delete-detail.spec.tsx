import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SettingsDetailContext } from './settings-detail.types'

const mocks = vi.hoisted(() => ({
  writeHeld: true,
  features: { astrology: true, appleHealth: false } as Record<string, boolean>,
}))

vi.mock('react-native', () => ({
  Text: (props: { children?: ReactNode }) => createElement('Text', props, props.children),
  View: (props: { children?: ReactNode }) => createElement('View', props, props.children),
}))
vi.mock('@tides/ui', () => ({ QuietAction: () => null }))
vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: (feature: string) => mocks.features[feature],
}))
vi.mock('@tides/ui/theme', () => ({ useTheme: () => ({ scheme: 'dark' }) }))
vi.mock('../../../../health', () => ({ useAppleHealthWriteHeld: () => mocks.writeHeld }))
vi.mock('../../../paywall/lib/manage-subscriptions', () => ({ openManageSubscriptions: vi.fn() }))
vi.mock('../../../settings-wheel/hooks/use-delete-subscription-notice', () => ({
  useDeleteSubscriptionNotice: () => null,
}))
vi.mock('../../../you-edits/account-actions', () => ({ deleteMe: vi.fn() }))
vi.mock('../../tear-down-deleted-session', () => ({ tearDownDeletedSession: vi.fn() }))
vi.mock('../detail-shell', () => ({
  DetailShell: (props: { children?: ReactNode }) => createElement('DetailShell', props, props.children),
  DetailTitle: (props: { children?: ReactNode }) => createElement('DetailTitle', props, props.children),
}))
vi.mock('../hold-to-delete', () => ({ HoldToDelete: () => null }))
vi.mock('./detail.styles', () => ({ detailStylesFor: () => ({}) }))

import { DeleteDetail } from './delete-detail'

const ctx = {
  t: (key: string) => key,
  haze: { show: vi.fn() },
  dismissSurface: vi.fn(),
  onBack: vi.fn(),
} as unknown as SettingsDetailContext

const renderedCopy = (): string[] => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(DeleteDetail, { ctx }))
  })
  return tree.root
    .findAllByType('Text' as never)
    .map((node) => String(node.props.children))
}

describe('[DeleteDetail] platform copy', () => {
  beforeEach(() => {
    mocks.features.astrology = true
    mocks.features.appleHealth = false
    mocks.writeHeld = true
  })

  it('Given astrology is carried, should show today\'s body only', () => {
    mocks.features.appleHealth = true

    expect(renderedCopy()).toEqual(['you.data.delete.body'])
  })

  it('Given astrology is not carried and Health is, should show the iOS body and the Health line', () => {
    mocks.features.astrology = false
    mocks.features.appleHealth = true

    expect(renderedCopy()).toEqual(['you.data.delete.body.ios', 'you.data.delete.health'])
  })

  it('Given Health is carried but write permission was never held, should show no Health line', () => {
    mocks.features.astrology = false
    mocks.features.appleHealth = true
    mocks.writeHeld = false

    expect(renderedCopy()).toEqual(['you.data.delete.body.ios'])
  })

  it('Given neither is carried, should show the iOS body alone', () => {
    mocks.features.astrology = false

    expect(renderedCopy()).toEqual(['you.data.delete.body.ios'])
  })
})
