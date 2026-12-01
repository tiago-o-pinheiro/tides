import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  termsReadOnly: false,
  reopen: vi.fn(),
  openDocument: vi.fn(),
}))

vi.mock('react-native', () => ({
  View: ({ children }: { children?: ReactNode }) => createElement('View', null, children),
}))
vi.mock('../../../../../common/hooks/use-open-document', () => ({
  useOpenDocument: () => ({ failedToOpen: false, openDocument: mocks.openDocument }),
}))
vi.mock('../../../../../core/constants/legal-urls', () => ({
  privacyUrl: () => 'privacy-url',
  termsUrl: () => 'terms-url',
}))
vi.mock('../../../../../core/services/legal-notice', () => ({
  useTermsReadOnly: () => mocks.termsReadOnly,
  requestLegalNoticeReopen: mocks.reopen,
}))
vi.mock('../settings-row', () => ({
  SettingsRow: (props: Record<string, unknown>) => createElement('SettingsRow', props),
}))
vi.mock('../detail-shell', () => ({
  DetailShell: ({ children }: { children?: ReactNode }) => createElement('DetailShell', null, children),
  DetailTitle: ({ children }: { children?: ReactNode }) => createElement('DetailTitle', null, children),
}))

import { LegalDetail } from './legal-detail'
import type { SettingsDetailContext } from './settings-detail.types'

const ctx = {
  t: (key: string) => key,
  language: 'en',
  onBack: vi.fn(),
} as unknown as SettingsDetailContext

const render = () => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(LegalDetail, { ctx }))
  })
  return renderer
}

describe('[LegalDetail] the updated Terms row', () => {
  beforeEach(() => {
    mocks.termsReadOnly = false
    mocks.reopen.mockClear()
  })

  it('Given an account that is not read-only, should list only the two documents', () => {
    const labels = render().root.findAllByType('SettingsRow' as never).map((row) => row.props.label)

    expect(labels).toEqual(['you.legal.terms.label', 'you.legal.privacy.label'])
  })

  it('Given a read-only account, should put the reopen line first', () => {
    mocks.termsReadOnly = true
    const rows = render().root.findAllByType('SettingsRow' as never)

    expect(rows.map((row) => row.props.label)).toEqual([
      'legal.notice.reopen.label',
      'you.legal.terms.label',
      'you.legal.privacy.label',
    ])
    expect(rows[0]!.props.sub).toBe('legal.notice.reopen.sub')
  })

  it('Given a press on the reopen line, should ask for the same sheet to open', () => {
    mocks.termsReadOnly = true
    const rows = render().root.findAllByType('SettingsRow' as never)

    act(() => {
      rows[0]!.props.onPress()
    })

    expect(mocks.reopen).toHaveBeenCalledTimes(1)
  })
})
