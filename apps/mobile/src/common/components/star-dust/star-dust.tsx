import { View } from 'react-native'
import { useTheme } from '@tides/ui/theme'
import { StarDustStar } from './components/star-dust-star/star-dust-star'

const STARS = [
  { x: 18, y: 22, r: 1.2, op: 0.42, dur: 4200, delay: 0 },
  { x: 84, y: 18, r: 0.9, op: 0.32, dur: 5600, delay: 1100 },
  { x: 12, y: 64, r: 0.7, op: 0.28, dur: 6000, delay: 400 },
  { x: 88, y: 48, r: 1.1, op: 0.40, dur: 4800, delay: 1800 },
  { x: 30, y: 78, r: 0.8, op: 0.30, dur: 5200, delay: 900 },
  { x: 70, y: 82, r: 1.0, op: 0.36, dur: 4600, delay: 2000 },
  { x: 50, y: 12, r: 0.7, op: 0.22, dur: 5800, delay: 1400 },
  { x: 8, y: 40, r: 0.6, op: 0.20, dur: 5000, delay: 600 },
] as const

export const StarDust = () => {
  const { isLight } = useTheme()
  if (isLight) return null
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
    >
      {STARS.map((s, i) => (
        <StarDustStar
          key={i}
          index={i}
          xPct={s.x}
          yPct={s.y}
          radius={s.r}
          baseOpacity={s.op}
          durationMs={s.dur}
          delayMs={s.delay}
        />
      ))}
    </View>
  )
}
