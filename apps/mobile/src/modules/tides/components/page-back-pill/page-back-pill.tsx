import { BackPill } from '@tides/ui'
import { useTranslate } from '../../../language'

type PageBackPillProps = {
  label: string
  onPress: () => void
  onImage?: boolean
}

export const PageBackPill = ({ label, onPress, onImage = false }: PageBackPillProps) => {
  const t = useTranslate()
  const plainBack = t('theme.page.back')

  return (
    <BackPill
      label={label}
      onPress={onPress}
      onImage={onImage}
      {...(label === plainBack ? {} : { accessibilityHint: plainBack })}
    />
  )
}
