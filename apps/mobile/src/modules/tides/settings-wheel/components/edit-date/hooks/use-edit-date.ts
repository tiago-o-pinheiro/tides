import { useCallback, useMemo, useState } from 'react'
import { clampToLatestBirthDate, latestBirthDate } from '../../../../../../common/lib/latest-birth-date'


type DateState = { d: number; m: number; y: number }

const ANCHOR_YEARS_AGO = 30

const daysInMonth = (year: number, month0: number): number =>
  new Date(year, month0 + 1, 0).getDate()

const anchorState = (): DateState => ({
  d: 1,
  m: 0,
  y: new Date().getFullYear() - ANCHOR_YEARS_AGO,
})

const parseInitial = (value: string | null): DateState => {
  if (!value) return anchorState()
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!m) return anchorState()
  const y = Number(m[1])
  const month = Number(m[2]) - 1
  const day = Number(m[3])
  if (Number.isNaN(y) || Number.isNaN(month) || Number.isNaN(day)) {
    return anchorState()
  }
  const max = daysInMonth(y, month)
  return { y, m: month, d: Math.min(day, max) }
}

const padTwo = (n: number): string => (n < 10 ? `0${n}` : String(n))

const formatBirthDate = (s: DateState): string =>
  `${s.y}-${padTwo(s.m + 1)}-${padTwo(s.d)}`

export const useEditDate = (initial: string | null) => {
  const [state, setState] = useState<DateState>(() => parseInitial(initial))
  const [touched, setTouched] = useState(false)

  const days = useMemo<readonly number[]>(() => {
    const max = daysInMonth(state.y, state.m)
    return Array.from({ length: max }, (_, i) => i + 1)
  }, [state.y, state.m])
  const months = useMemo<readonly number[]>(
    () => Array.from({ length: 12 }, (_, i) => i),
    [],
  )
  const years = useMemo<readonly number[]>(() => {
    const upperBound = latestBirthDate().y
    return Array.from({ length: 100 }, (_, i) => upperBound - i)
  }, [])

  const setDay = useCallback((d: number) => {
    setState((prev) => {
      if (d !== prev.d) setTouched(true)
      return clampToLatestBirthDate({ ...prev, d })
    })
  }, [])
  const setMonth = useCallback((m: number) => {
    setState((prev) => {
      if (m !== prev.m) setTouched(true)
      const max = daysInMonth(prev.y, m)
      return clampToLatestBirthDate({ ...prev, m, d: Math.min(prev.d, max) })
    })
  }, [])
  const setYear = useCallback((y: number) => {
    setState((prev) => {
      if (y !== prev.y) setTouched(true)
      const max = daysInMonth(y, prev.m)
      return clampToLatestBirthDate({ ...prev, y, d: Math.min(prev.d, max) })
    })
  }, [])

  return {
    state,
    days,
    months,
    years,
    setDay,
    setMonth,
    setYear,
    touched,
    formatted: formatBirthDate(state),
  } as const
}
