'use client'

import { useLayoutEffect } from 'react'
import { usePathname } from 'next/navigation'
import { darkColors, lightColors } from './tokens'

/** Next client navigations reuse the document, so the boot script does not run again. */
export const ThemePreviewSync = () => {
  const pathname = usePathname()

  useLayoutEffect(() => {
    if (process.env.NODE_ENV !== 'development') return
    let theme: 'dark' | 'light' = 'dark'
    try {
      const requested = new URLSearchParams(window.location.search).get('theme')
      if (requested === 'dark' || requested === 'light') {
        sessionStorage.setItem('tides-theme-preview', requested)
      }
      if (sessionStorage.getItem('tides-theme-preview') === 'light') theme = 'light'
    } catch {
      if (new URLSearchParams(window.location.search).get('theme') === 'light') theme = 'light'
    }

    if (theme === 'light') document.documentElement.setAttribute('data-tides-theme', 'light')
    else document.documentElement.removeAttribute('data-tides-theme')

    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      theme === 'light' ? lightColors.background.base : darkColors.background.base,
    )
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', theme)
  }, [pathname])

  return null
}
