import { type ReactNode } from 'react'
import { type StyleProp, type TextInputProps, type TextStyle } from 'react-native'
import { type OnbMode } from '../../../modules/onboarding/components/onboarding.theme'

export type FormFieldProps = Omit<TextInputProps, 'style'> & {
  mode: OnbMode
  label?: string
  trailing?: ReactNode
  hint?: string | null
  hintAppendix?: string | null
  announceHint?: boolean
  align?: 'left' | 'center'
  measure?: number
  textStyle?: StyleProp<TextStyle>
}
