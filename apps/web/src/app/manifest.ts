import type { MetadataRoute } from 'next'
import { APP_NAME } from '@/core/constants'
import { colors } from '@/core/theme'

const manifest = (): MetadataRoute.Manifest => ({
  name: APP_NAME,
  short_name: APP_NAME,
  theme_color: colors.background.base,
  background_color: colors.background.base,
  display: 'browser',
  start_url: '/',
  icons: [
    { src: '/icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
  ],
})

export default manifest
