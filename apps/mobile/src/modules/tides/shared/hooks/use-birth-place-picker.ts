
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as Location from 'expo-location'
import { rememberPlaceLabel } from '../../lib/resolve-today-place'

const GEO_API = 'https://geocoding-api.open-meteo.com/v1/search'
const SEARCH_DEBOUNCE_MS = 250
const MAX_RESULTS = 5

const GEOCODER_LANGUAGE_OVERRIDES: Record<string, string> = {
  'pt-br': 'pt',
}

export const toGeocoderLanguage = (appLocale: string): string =>
  GEOCODER_LANGUAGE_OVERRIDES[appLocale] ?? appLocale

export type SelectedBirthPlace = {
  city: string
  country: string
  lat: number
  lng: number
}

export type GeoResult = {
  city: string
  country: string
  lat: number
  lng: number
  admin1: string | null
}

export type BirthPlacePickerPhase = 'default' | 'expanded' | 'selected' | 'denied'

export type UseBirthPlacePickerOptions = {
  initial?: SelectedBirthPlace | null
  language: string
  onCommit: (next: SelectedBirthPlace) => void
  onCommitNull?: () => void
}

export type UseBirthPlacePickerReturn = {
  phase: BirthPlacePickerPhase
  selected: SelectedBirthPlace | null
  query: string
  results: readonly GeoResult[]
  denied: boolean

  useDeviceLocation: () => Promise<void>
  expandSearch: () => void
  setQuery: (next: string) => void
  pickResult: (result: GeoResult) => void
  reset: () => void
  commit: () => void
  commitNull: () => void
}

const runSearch = async (
  query: string,
  language: string,
): Promise<GeoResult[]> => {
  try {
    const url = new URL(GEO_API)
    url.searchParams.set('name', query)
    url.searchParams.set('count', String(MAX_RESULTS))
    url.searchParams.set('language', toGeocoderLanguage(language))
    url.searchParams.set('format', 'json')
    const response = await fetch(url.toString())
    if (!response.ok) return []
    const body = (await response.json()) as {
      results?: Array<{
        name?: string
        country?: string
        latitude?: number
        longitude?: number
        admin1?: string
      }>
    }
    if (!body.results) return []
    return body.results
      .filter(
        (r): r is Required<Pick<typeof r, 'name' | 'latitude' | 'longitude'>> &
          typeof r =>
          typeof r.name === 'string' &&
          typeof r.latitude === 'number' &&
          typeof r.longitude === 'number',
      )
      .map((r) => ({
        city: r.name,
        country: r.country ?? '',
        admin1: r.admin1 ?? null,
        lat: r.latitude,
        lng: r.longitude,
      }))
  } catch {
    return []
  }
}

export const useBirthPlacePicker = (
  options: UseBirthPlacePickerOptions,
): UseBirthPlacePickerReturn => {
  const { initial, language, onCommit, onCommitNull } = options

  const [phase, setPhase] = useState<BirthPlacePickerPhase>(
    initial ? 'selected' : 'default',
  )
  const [selected, setSelected] = useState<SelectedBirthPlace | null>(
    initial ?? null,
  )
  const [query, setQueryState] = useState('')
  const [results, setResults] = useState<readonly GeoResult[]>([])

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const requestRef = useRef(0)

  const isMountedRef = useRef(true)
  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (phase !== 'expanded') return undefined
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setResults([])
      return undefined
    }
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      const requestId = ++requestRef.current
      void runSearch(trimmed, language).then((next) => {
        if (!isMountedRef.current) return
        if (requestId !== requestRef.current) return
        setResults(next)
      })
    }, SEARCH_DEBOUNCE_MS)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [phase, query, language])


  const useDeviceLocation = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (!isMountedRef.current) return
      if (status !== 'granted') {
        setPhase('denied')
        return
      }
      const position = await Location.getCurrentPositionAsync({})
      if (!isMountedRef.current) return
      const { latitude, longitude } = position.coords
      let label = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`
      let country = ''
      try {
        const reverse = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        })
        if (!isMountedRef.current) return
        const first = reverse[0]
        if (first) {
          const namedCity = first.city ?? first.subregion ?? first.region
          if (namedCity) {
            label = namedCity
            rememberPlaceLabel({ latitude, longitude }, namedCity)
          }
          country = first.country ?? ''
        }
      } catch {
      }
      if (!isMountedRef.current) return
      setSelected({ city: label, country, lat: latitude, lng: longitude })
      setPhase('selected')
    } catch {
      if (!isMountedRef.current) return
      setPhase('denied')
    }
  }, [])

  const expandSearch = useCallback(() => {
    setPhase('expanded')
  }, [])

  const setQuery = useCallback((next: string) => {
    setQueryState(next)
  }, [])

  const pickResult = useCallback((result: GeoResult) => {
    setSelected({
      city: result.city,
      country: result.country,
      lat: result.lat,
      lng: result.lng,
    })
    setPhase('selected')
  }, [])

  const reset = useCallback(() => {
    setSelected(null)
    setPhase('default')
    setQueryState('')
    setResults([])
  }, [])

  const commit = useCallback(() => {
    if (!selected) return
    onCommit(selected)
  }, [selected, onCommit])

  const commitNull = useCallback(() => {
    setSelected(null)
    setPhase('default')
    onCommitNull?.()
  }, [onCommitNull])

  const denied = useMemo(() => phase === 'denied', [phase])

  return {
    phase,
    selected,
    query,
    results,
    denied,
    useDeviceLocation,
    expandSearch,
    setQuery,
    pickResult,
    reset,
    commit,
    commitNull,
  }
}
