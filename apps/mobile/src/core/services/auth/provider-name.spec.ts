import { describe, expect, it, vi } from 'vitest'

const freshProviderName = async () => {
  vi.resetModules()
  return import('./provider-name')
}

describe('[provider-name]', () => {
  it('Given no Apple or Google sign-in in this process, should never say the name came from a provider', async () => {
    const { isNameFromProvider } = await freshProviderName()

    expect(isNameFromProvider({ id: 'user-1', name: 'Lucia' })).toBe(false)
  })

  it('Given the provider handed over the name the account now carries, should say it came from the provider', async () => {
    const { isNameFromProvider, noteProviderName } = await freshProviderName()

    noteProviderName('user-1', ' Lucía García ')

    expect(isNameFromProvider({ id: 'user-1', name: 'Lucía García' })).toBe(true)
  })

  it('Given the account carries a name the person typed instead, should not say it came from the provider', async () => {
    const { isNameFromProvider, noteProviderName } = await freshProviderName()

    noteProviderName('user-1', 'Lucía García')

    expect(isNameFromProvider({ id: 'user-1', name: 'Lucia' })).toBe(false)
  })

  it('Given another account signs in later in the same process, should not lend it the first account’s provider name', async () => {
    const { isNameFromProvider, noteProviderName } = await freshProviderName()

    noteProviderName('user-1', 'Lucía García')

    expect(isNameFromProvider({ id: 'user-2', name: 'Lucía García' })).toBe(false)
  })

  it('Given the provider handed over no name, should not say a name came from it', async () => {
    const { isNameFromProvider, noteProviderName } = await freshProviderName()

    noteProviderName('user-1', 'Lucía García')
    noteProviderName('user-1', null)

    expect(isNameFromProvider({ id: 'user-1', name: 'Lucía García' })).toBe(false)
    expect(isNameFromProvider({ id: 'user-1', name: null })).toBe(false)
  })
})
