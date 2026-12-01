import type { Locale } from '@/core/locale'
import { SCREEN_SHOTS, halfShotPath, shotPath, type ScreenName } from './screen-plate.shots'
import styles from './styles.module.css'

type ScreenPlateProps = {
  locale: Locale
  name: ScreenName
  alt: string
  placement: 'free' | 'flush'
  eager?: boolean
}

const SIZES_BY_PLACEMENT = {
  free: '(min-width: 64em) 360px, (min-width: 48em) 340px, 300px',
  flush: '(min-width: 64em) 320px, (min-width: 48em) 300px, 260px',
} as const

export const ScreenPlate = ({ locale, name, alt, placement, eager = false }: ScreenPlateProps) => (
  <figure className={placement === 'free' ? styles.free : styles.flush}>
    <img
      className={styles.image}
      src={shotPath(locale, name)}
      srcSet={`${halfShotPath(locale, name)} 391w, ${shotPath(locale, name)} 782w`}
      sizes={SIZES_BY_PLACEMENT[placement]}
      width={SCREEN_SHOTS[name].width}
      height={SCREEN_SHOTS[name].height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      {...(eager ? { fetchPriority: 'high' as const } : {})}
      decoding="async"
    />
  </figure>
)
