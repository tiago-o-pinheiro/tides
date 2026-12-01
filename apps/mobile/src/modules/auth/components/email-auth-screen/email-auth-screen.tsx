import { Children, useContext, useLayoutEffect, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { layout, sizes, spacing } from '@tides/styleguide'
import { Button, IconButton, QuietAction } from '@tides/ui'
import { useKeyboardCushion } from '../../../../common/hooks/use-keyboard-cushion'
import { useOpenDocument } from '../../../../common/hooks/use-open-document'
import { privacyUrl, termsUrl } from '../../../../core/constants/legal-urls'
import { useLanguage, useTranslate } from '../../../language'
import {
  OnbHeading,
  OnboardingStepTransition,
  PairedFooter,
  ScreenScaffold,
  TermsLine,
  type OnbMode,
} from '../../../onboarding/components'
import { EmailSheetContext } from './email-sheet-context'

type EmailAuthScreenProps = {
  mode?: OnbMode
  title: string
  sub?: ReactNode
  onBack: () => void
  commitLabel: string
  onCommit: () => void
  commitDisabled?: boolean
  commitLoading?: boolean
  ghostLabel?: string
  onGhost?: () => void
  // 'courtesy' may leave with the keyboard; 'disclosure' is the contract line
  // and must stay with the commit control it qualifies (TRLGDCU Art. 80.1).
  legalLine?: 'none' | 'courtesy' | 'disclosure'
  children: ReactNode
}

export const EmailAuthScreen = ({
  mode = 'dark',
  title,
  sub,
  onBack,
  commitLabel,
  onCommit,
  commitDisabled = false,
  commitLoading = false,
  ghostLabel,
  onGhost,
  legalLine = 'none',
  children,
}: EmailAuthScreenProps) => {
  const t = useTranslate()
  const { language } = useLanguage()
  const { openDocument } = useOpenDocument()
  const { cushion, keyboardMs } = useKeyboardCushion()
  const lifted = cushion > 0
  const showLegalLine = legalLine === 'disclosure' || (legalLine === 'courtesy' && !lifted)
  const sheetSlot = useContext(EmailSheetContext)

  useLayoutEffect(() => {
    sheetSlot?.register({
      title,
      body: [sub, ...Children.toArray(children)],
      commitLabel,
      onCommit,
      commitDisabled,
      commitLoading,
      ghostLabel,
      onGhost,
      legalLine,
    })
  })

  if (sheetSlot) return null

  return (
    <OnboardingStepTransition>
      <ScreenScaffold
        mode={mode}
        topInset={spacing[13]}
        extraReserve={cushion}
        contentGravity={lifted ? 'bottom' : 'centre'}
        leading={
          <IconButton
            glyph="back"
            onPress={onBack}
            accessibilityLabel={t('auth.email.back.a11y')}
          />
        }
        heading={<OnbHeading mode={mode}>{title}</OnbHeading>}
        sub={sub}
        footer={
          <PairedFooter mode={mode} keyboardCushion={cushion} keyboardMs={keyboardMs}>
            <Button
              label={commitLabel}
              onPress={onCommit}
              disabled={commitDisabled}
              loading={commitLoading}
            />
            {showLegalLine ? (
              <TermsLine
                mode={mode}
                compact={lifted}
                onTerms={() => openDocument(termsUrl(language))}
                onPrivacy={() => openDocument(privacyUrl(language))}
              />
            ) : null}
          </PairedFooter>
        }
      >
        <View style={styles.column}>
          {children}
          {ghostLabel && onGhost ? (
            <View style={styles.ghost}>
              <QuietAction
                scale="chrome"
                maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
                tone="secondary"
                label={ghostLabel}
                onPress={onGhost}
              />
            </View>
          ) : null}
        </View>
      </ScreenScaffold>
    </OnboardingStepTransition>
  )
}

const styles = StyleSheet.create({
  column: {
    width: '100%',
    paddingHorizontal: layout.screenGutter,
    gap: spacing[6],
  },
  ghost: {
    alignSelf: 'flex-start',
  },
})
