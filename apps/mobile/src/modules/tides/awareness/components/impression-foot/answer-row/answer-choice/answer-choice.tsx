import { sizes } from '@tides/styleguide'
import { Button, QuietAction } from '@tides/ui'

export type AnswerLook = 'links' | 'buttons'

type AnswerChoiceProps = {
  look: AnswerLook
  label: string
  selected: boolean
  accessibilityHint: string
  onPress: () => void
}

export const AnswerChoice = ({ look, label, selected, accessibilityHint, onPress }: AnswerChoiceProps) => {
  if (look === 'links') {
    return (
      <QuietAction
        scale="chrome"
        maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
        tone="secondary"
        label={label}
        selected={selected}
        accessibilityHint={accessibilityHint}
        onPress={onPress}
      />
    )
  }

  return (
    <Button
      size="compact"
      variant={selected ? 'primary' : 'secondary'}
      label={label}
      selected={selected}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
    />
  )
}
