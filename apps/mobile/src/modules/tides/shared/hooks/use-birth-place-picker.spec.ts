import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  requestForegroundPermissionsAsync: vi.fn(),
  getCurrentPositionAsync: vi.fn(),
  reverseGeocodeAsync: vi.fn(),
  rememberPlaceLabel: vi.fn(),
}))

vi.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: mocks.requestForegroundPermissionsAsync,
  getCurrentPositionAsync: mocks.getCurrentPositionAsync,
  reverseGeocodeAsync: mocks.reverseGeocodeAsync,
}))

vi.mock('../../lib/resolve-today-place', () => ({
  rememberPlaceLabel: mocks.rememberPlaceLabel,
}))

const { toGeocoderLanguage, useBirthPlacePicker } = await import('./use-birth-place-picker')

describe('[toGeocoderLanguage]', () => {
  it('Given pt-br, should map to the ISO-639-1 pt code', () => {
    expect(toGeocoderLanguage('pt-br')).toBe('pt')
  })

  it('Given en, should pass through unchanged', () => {
    expect(toGeocoderLanguage('en')).toBe('en')
  })

  it('Given es, should pass through unchanged', () => {
    expect(toGeocoderLanguage('es')).toBe('es')
  })
})

describe('[useBirthPlacePicker] device location', () => {
  let picker!: ReturnType<typeof useBirthPlacePicker>

  const Probe = () => {
    picker = useBirthPlacePicker({ language: 'en', onCommit: () => undefined })
    return null
  }

  beforeEach(() => {
    mocks.requestForegroundPermissionsAsync.mockReset()
    mocks.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' })
    mocks.getCurrentPositionAsync.mockReset()
    mocks.getCurrentPositionAsync.mockResolvedValue({
      coords: { latitude: 41.387412, longitude: 2.168612 },
    })
    mocks.reverseGeocodeAsync.mockReset()
    mocks.rememberPlaceLabel.mockReset()
  })

  const useDeviceLocation = async () => {
    act(() => {
      TestRenderer.create(createElement(Probe))
    })
    await act(async () => {
      await picker.useDeviceLocation()
    })
  }

  it('Given a named city, should remember its label for the on-device cache at the precise fix', async () => {
    mocks.reverseGeocodeAsync.mockResolvedValue([{ city: 'Barcelona', country: 'Spain' }])

    await useDeviceLocation()

    expect(picker.selected).toMatchObject({ city: 'Barcelona', country: 'Spain' })
    expect(mocks.rememberPlaceLabel).toHaveBeenCalledWith(
      { latitude: 41.387412, longitude: 2.168612 },
      'Barcelona',
    )
  })

  it('Given a geocoder that names nothing, should remember no label', async () => {
    mocks.reverseGeocodeAsync.mockResolvedValue([])

    await useDeviceLocation()

    expect(mocks.rememberPlaceLabel).not.toHaveBeenCalled()
  })
})
