import { IconButton } from '@tides/ui'
import { useTranslate } from '../../../../language'
import { PageBackPill } from '../../page-back-pill'
import { PageChromeRow } from '../../page-chrome-row'

type DayPageChromeProps = {
  fromComposer: boolean
  backLabel: string
  onImage: boolean
  onClose: () => void
}

export const DayPageChrome = ({ fromComposer, backLabel, onImage, onClose }: DayPageChromeProps) => {
  const t = useTranslate()

  return (
    <PageChromeRow>
      {fromComposer ? (
        <IconButton glyph="close" accessibilityLabel={t('day.close')} onPress={onClose} onImage={onImage} floating />
      ) : (
        <PageBackPill label={backLabel} onPress={onClose} onImage={onImage} />
      )}
    </PageChromeRow>
  )
}
