import { useEffect, useRef, useState } from 'react'

const SEARCH_SETTLE_MS = 300

export const useDebouncedSearch = (onSearch: (search: string) => void) => {
  const [text, setText] = useState('')
  const onSearchRef = useRef(onSearch)

  useEffect(() => {
    onSearchRef.current = onSearch
  })

  useEffect(() => {
    const timeoutId = setTimeout(() => onSearchRef.current(text.trim()), SEARCH_SETTLE_MS)
    return () => clearTimeout(timeoutId)
  }, [text])

  return [text, setText] as const
}
