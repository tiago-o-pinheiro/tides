import { describe, expect, it, vi } from 'vitest'
import type { ReactElement } from 'react'
import type { SettingsDetailContext } from './settings-detail.types'

vi.mock('../../../../../core/services/outbox', () => ({ patchMeOptimistic: vi.fn() }))
vi.mock('../detail-choice-list', () => ({ ChoiceList: () => null }))
vi.mock('../detail-shell', () => ({ DetailShell: () => null, DetailTitle: () => null }))

import { LensDetail } from './lens-detail'

const asideFor = (enabled: boolean | null): string => {
  const ctx = {
    t: (key: string) => key,
    user: enabled === null ? null : { aiReflectionsEnabled: enabled },
  } as SettingsDetailContext
  const shell = LensDetail({ ctx })
  const title = (shell.props.children as ReactElement<{ aside: string }>[])[0]
  if (!title) throw new Error('Reading detail title missing')
  return title.props.aside as string
}

describe('[LensDetail] AI choice', () => {
  it.each([null, false])('uses a future conditional aside for AI state %s', (enabled) => {
    expect(asideFor(enabled)).toBe('you.reflection.lens.aside.off')
  })

  it('describes new reflections after AI is enabled', () => {
    expect(asideFor(true)).toBe('you.reflection.lens.aside')
  })
})
