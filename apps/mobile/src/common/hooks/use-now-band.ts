import { useEffect, useState } from 'react'
import { AppState } from 'react-native'
import { bandOfHour } from '../lib/image-cell'

const currentBand = () => bandOfHour(new Date().getHours())

export const useNowBand = () => {
  const [band, setBand] = useState(currentBand)

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setBand(currentBand())
    })
    return () => subscription.remove()
  }, [])

  return band
}
