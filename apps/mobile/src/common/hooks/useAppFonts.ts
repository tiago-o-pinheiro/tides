import {
  CormorantGaramond_300Light_Italic,
  CormorantGaramond_400Regular,
  CormorantGaramond_400Regular_Italic,
  CormorantGaramond_500Medium,
} from '@expo-google-fonts/cormorant-garamond'
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans'
import { useFonts } from 'expo-font'
import { FONT_FAMILIES } from '@tides/styleguide'

export const useAppFonts = (): { ready: boolean } => {
  const [loaded, error] = useFonts({
    [FONT_FAMILIES.primary]: CormorantGaramond_400Regular,
    [FONT_FAMILIES.primaryMedium]: CormorantGaramond_500Medium,
    [FONT_FAMILIES.primaryItalic]: CormorantGaramond_400Regular_Italic,
    [FONT_FAMILIES.primaryItalicLight]: CormorantGaramond_300Light_Italic,
    [FONT_FAMILIES.secondary]: DMSans_400Regular,
    [FONT_FAMILIES.secondaryMedium]: DMSans_500Medium,
    [FONT_FAMILIES.secondarySemiBold]: DMSans_700Bold,
  })

  if (error && __DEV__) {
    console.warn('[tides] font load error', error)
  }

  return { ready: loaded }
}
