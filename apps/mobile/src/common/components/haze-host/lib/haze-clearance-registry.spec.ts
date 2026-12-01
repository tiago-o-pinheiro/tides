import { describe, expect, it, vi } from 'vitest'
import { createHazeClearanceRegistry } from './haze-clearance-registry'

const registryWithLog = () => {
  const published = vi.fn<(clearance: number | null) => void>()
  return { registry: createHazeClearanceRegistry(published), published }
}

describe('[haze clearance registry]', () => {
  it('Given one surface places its chrome, should publish that clearance', () => {
    const { registry, published } = registryWithLog()

    registry.place('tabs', 105.4)

    expect(published).toHaveBeenLastCalledWith(105.4)
  })

  it('Given a second surface opens over the first, should publish the one on top', () => {
    const { registry, published } = registryWithLog()

    registry.place('tabs', 105.4)
    registry.place('composer', 96)

    expect(published).toHaveBeenLastCalledWith(96)
  })

  it('Given the surface underneath updates its value, should keep the one on top', () => {
    const { registry, published } = registryWithLog()

    registry.place('tabs', 105.4)
    registry.place('composer', 96)
    registry.place('tabs', 91.4)

    expect(published).toHaveBeenLastCalledWith(96)
  })

  it('Given the surface on top rides the keyboard, should publish its new value', () => {
    const { registry, published } = registryWithLog()

    registry.place('tabs', 105.4)
    registry.place('composer', 96)
    registry.place('composer', 336)

    expect(published).toHaveBeenLastCalledWith(336)
  })

  it('Given the surface on top closes, should fall back to the one underneath', () => {
    const { registry, published } = registryWithLog()

    registry.place('tabs', 105.4)
    registry.place('composer', 96)
    registry.release('composer')

    expect(published).toHaveBeenLastCalledWith(105.4)
  })

  it('Given a released surface returns, should put it back on top', () => {
    const { registry, published } = registryWithLog()

    registry.place('tabs', 105.4)
    registry.place('composer', 96)
    registry.release('tabs')
    registry.place('tabs', 105.4)

    expect(published).toHaveBeenLastCalledWith(105.4)
  })

  it('Given every surface has closed, should publish no clearance so the home-indicator default applies', () => {
    const { registry, published } = registryWithLog()

    registry.place('tabs', 105.4)
    registry.release('tabs')

    expect(published).toHaveBeenLastCalledWith(null)
  })

  it('Given a surface that never placed anything is released, should publish nothing', () => {
    const { registry, published } = registryWithLog()

    registry.release('composer')

    expect(published).not.toHaveBeenCalled()
  })
})
