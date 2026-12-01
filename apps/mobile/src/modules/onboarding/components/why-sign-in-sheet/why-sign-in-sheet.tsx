import { Platform } from 'react-native'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../language'
import { AuthSheet } from '../auth-sheet'
import { type AuthSheetLineFade } from '../auth-sheet/auth-sheet.types'
import { WhyLines, whyBandBlockId } from './why-lines'
import { whySignInRows } from './lib/why-rows'

const platform = Platform.OS === 'ios' ? 'ios' : 'android'
const rows = whySignInRows(platform)
const BAND_BLOCK_ID = whyBandBlockId(rows[0]?.titleKey ?? '')

type WhySignInSheetProps = {
  visible: boolean
  onClose: () => void
}

export const WhySignInSheet = ({ visible, onClose }: WhySignInSheetProps) => {
  const t = useTranslate()
  const { colors } = useTheme()

  const renderLines = (fade: AuthSheetLineFade) => (
    <WhyLines
      fade={fade}
      rows={rows.map((row) => ({
        key: row.titleKey,
        glyph: row.glyph,
        title: t(row.titleKey),
        body: t(row.bodyKey),
      }))}
      note={t('signin.why.note')}
      selectionColor={colors.sage.emph}
    />
  )

  return (
    <AuthSheet
      visible={visible}
      onClose={onClose}
      title={t('signin.why.title')}
      closeA11yLabel={t('sheet.action.close')}
      lineBody={{ bandBlockId: BAND_BLOCK_ID, render: renderLines }}
    />
  )
}
