import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useDeleteSubscriptionNotice } from './use-delete-subscription-notice'

const mocks = vi.hoisted(() => ({
  hasStoreEntitlement: false,
}))

vi.mock('../../../../core/services/purchases', () => ({
  usePremium: () => ({ hasStoreEntitlement: mocks.hasStoreEntitlement }),
}))

vi.mock('../../../language', () => ({
  useTranslate: () => (id: string) => id,
}))

type Api = ReturnType<typeof useDeleteSubscriptionNotice>

const renderNotice = () => {
  const captured: { current: Api } = { current: null }
  const Probe = () => {
    captured.current = useDeleteSubscriptionNotice()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured
}

describe('[useDeleteSubscriptionNotice]', () => {
  beforeEach(() => {
    mocks.hasStoreEntitlement = false
  })

  it('Given a live store entitlement, should surface the subscription warning and manage affordance copy', () => {
    mocks.hasStoreEntitlement = true
    const captured = renderNotice()
    expect(captured.current).toEqual({
      notice: 'you.data.delete.subscription.aside',
      manageLabel: 'you.data.delete.subscription.manage',
      manageHint: 'you.data.delete.subscription.manage-hint',
    })
  })

  it('Given a free account, should surface nothing', () => {
    const captured = renderNotice()
    expect(captured.current).toBeNull()
  })

  it('Given a granted-trial user with no store subscription, should surface nothing — there is nothing to cancel', () => {
    mocks.hasStoreEntitlement = false
    const captured = renderNotice()
    expect(captured.current).toBeNull()
  })
})
