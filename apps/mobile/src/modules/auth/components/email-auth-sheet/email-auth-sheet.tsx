import {
  cloneElement,
  isValidElement,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { StyleSheet, View } from 'react-native'
import { sizes, spacing } from '@tides/styleguide'
import { Button, IconButton, QuietAction } from '@tides/ui'
import { useKeyboardCushion } from '../../../../common/hooks/use-keyboard-cushion'
import { useOpenDocument } from '../../../../common/hooks/use-open-document'
import { privacyUrl, termsUrl } from '../../../../core/constants/legal-urls'
import { useLanguage, useTranslate } from '../../../language'
import { AuthSheet } from '../../../onboarding/components/auth-sheet'
import { TermsLine } from '../../../onboarding/components'
import { useRefocusToken } from '../../hooks/use-refocus-token'
import {
  INITIAL_EMAIL_STEPS,
  navigateTo,
  popStep,
  resetTo,
  type EmailStep,
} from '../../lib/email-step'
import { ConfirmView } from '../../views/Confirm.view'
import { CreateView } from '../../views/Create.view'
import { RecoverView } from '../../views/Recover.view'
import { RecoverCodeView } from '../../views/RecoverCode.view'
import { ResetView } from '../../views/Reset.view'
import { SignInView } from '../../views/SignIn.view'
import {
  EmailSheetContext,
  type EmailSheetChrome,
  type EmailSheetSlot,
} from '../email-auth-screen/email-sheet-context'

type EmailAuthSheetProps = {
  visible: boolean
  onClose: () => void
}

type StepViewProps = {
  step: EmailStep
  clearedAt: number | null
  onBack: () => void
  onNavigate: (step: EmailStep) => void
  onReset: (steps: readonly EmailStep[]) => void
}

const StepView = ({ step, clearedAt, onBack, onNavigate, onReset }: StepViewProps) => {
  switch (step.name) {
    case 'signIn':
      return (
        <SignInView
          justReset={step.justReset === true}
          onBack={onBack}
          onCreate={() => {
            onNavigate({ name: 'create' })
          }}
          onForgot={(email) => {
            onNavigate({ name: 'recover', email })
          }}
          onFinishConfirming={(email) => {
            onNavigate({ name: 'confirm', email })
          }}
        />
      )
    case 'create':
      return (
        <CreateView
          initialEmail={step.email ?? ''}
          clearedAt={clearedAt}
          onBack={onBack}
          onSent={(email) => {
            onNavigate({ name: 'confirm', email })
          }}
          onSignIn={() => {
            onNavigate({ name: 'signIn' })
          }}
        />
      )
    case 'confirm':
      return <ConfirmView email={step.email} onBack={onBack} />
    case 'recover':
      return (
        <RecoverView
          initialEmail={step.email ?? ''}
          onBack={onBack}
          onSent={(email) => {
            onNavigate({ name: 'recoverCode', email })
          }}
        />
      )
    case 'recoverCode':
      return (
        <RecoverCodeView
          email={step.email}
          rejectedAt={step.rejectedAt ?? null}
          clearedAt={clearedAt}
          onBack={onBack}
          onContinue={(code) => {
            onNavigate({ name: 'reset', email: step.email, code })
          }}
        />
      )
    case 'reset':
      return (
        <ResetView
          email={step.email}
          code={step.code}
          onBack={onBack}
          onDone={() => {
            onReset([{ name: 'signIn', justReset: true }])
          }}
          onCodeRejected={() => {
            onNavigate({ name: 'recoverCode', email: step.email, rejectedAt: Date.now() })
          }}
        />
      )
  }
}

type StepSlotProps = Omit<StepViewProps, 'clearedAt'> & {
  slotKey: string
  isActive: boolean
  onRegister: (slotKey: string, chrome: EmailSheetChrome) => void
}

const StepSlot = ({ slotKey, isActive, onRegister, ...viewProps }: StepSlotProps) => {
  const clearedAt = useRefocusToken(isActive)
  const slot = useMemo<EmailSheetSlot>(
    () => ({
      register: (chrome) => {
        onRegister(slotKey, chrome)
      },
    }),
    [slotKey, onRegister],
  )
  return (
    <EmailSheetContext.Provider value={slot}>
      <StepView {...viewProps} clearedAt={clearedAt} />
    </EmailSheetContext.Provider>
  )
}

type StepHostProps = {
  steps: readonly EmailStep[]
  generation: number
  onBack: () => void
  onNavigate: (step: EmailStep) => void
  onReset: (steps: readonly EmailStep[]) => void
  onRegister: (slotKey: string, chrome: EmailSheetChrome) => void
}

const slotKeyFor = (generation: number, index: number) => `${generation}:${index}`

const StepHost = memo(
  ({ steps, generation, onBack, onNavigate, onReset, onRegister }: StepHostProps) => (
    <>
      {steps.map((step, index) => (
        <StepSlot
          key={slotKeyFor(generation, index)}
          slotKey={slotKeyFor(generation, index)}
          isActive={index === steps.length - 1}
          step={step}
          onBack={onBack}
          onNavigate={onNavigate}
          onReset={onReset}
          onRegister={onRegister}
        />
      ))}
    </>
  ),
)

export const EmailAuthSheet = ({ visible, onClose }: EmailAuthSheetProps) => {
  const t = useTranslate()
  const { language } = useLanguage()
  const { openDocument } = useOpenDocument()
  const { cushion } = useKeyboardCushion()
  const [steps, setSteps] = useState<readonly EmailStep[]>(INITIAL_EMAIL_STEPS)
  const [generation, setGeneration] = useState(0)
  const [chromes, setChromes] = useState<Record<string, EmailSheetChrome>>({})
  const [wasVisible, setWasVisible] = useState(visible)

  if (visible !== wasVisible) {
    setWasVisible(visible)
    if (visible) {
      setSteps(INITIAL_EMAIL_STEPS)
      setGeneration((current) => current + 1)
      setChromes({})
    }
  }

  const isDeep = steps.length > 1
  const dismissRef = useRef<() => void>(onClose)
  useEffect(() => {
    dismissRef.current = isDeep ? () => setSteps(popStep) : onClose
  }, [isDeep, onClose])

  const handleDismiss = useCallback(() => {
    dismissRef.current()
  }, [])
  const handleNavigate = useCallback((step: EmailStep) => {
    setSteps((current) => navigateTo(current, step))
  }, [])
  const handleReset = useCallback((next: readonly EmailStep[]) => {
    setSteps(resetTo(next))
    setGeneration((current) => current + 1)
  }, [])
  const handleRegister = useCallback((slotKey: string, chrome: EmailSheetChrome) => {
    setChromes((current) => ({ ...current, [slotKey]: chrome }))
  }, [])

  const activeKey = slotKeyFor(generation, steps.length - 1)
  const chrome = chromes[activeKey]
  const body = (chrome?.body ?? []).map((node, index) =>
    isValidElement(node) ? cloneElement(node, { key: `${activeKey}:${index}` }) : node,
  )
  const showLegalLine =
    chrome?.legalLine === 'disclosure' ||
    (chrome?.legalLine === 'courtesy' && cushion === 0)

  return (
    <>
      {visible ? (
        <View style={styles.host} pointerEvents="none">
          <StepHost
            steps={steps}
            generation={generation}
            onBack={handleDismiss}
            onNavigate={handleNavigate}
            onReset={handleReset}
            onRegister={handleRegister}
          />
        </View>
      ) : null}
      <AuthSheet
        visible={visible}
        onClose={onClose}
        onBack={handleDismiss}
        dismissLocked={chrome?.commitLoading === true}
        title={chrome?.title ?? ''}
        closeA11yLabel={t('sheet.action.close')}
        leading={
          isDeep ? (
            <IconButton
              glyph="back"
              onPress={handleDismiss}
              accessibilityLabel={t('auth.email.back.a11y')}
            />
          ) : undefined
        }
        foot={
          chrome ? (
            <View style={{ marginBottom: cushion }}>
              <Button
                label={chrome.commitLabel}
                onPress={chrome.onCommit}
                disabled={chrome.commitDisabled}
                loading={chrome.commitLoading}
              />
              {chrome.ghostLabel && chrome.onGhost ? (
                <View style={styles.ghost}>
                  <QuietAction
                    scale="chrome"
                    maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
                    tone="secondary"
                    label={chrome.ghostLabel}
                    onPress={chrome.onGhost}
                  />
                </View>
              ) : null}
              {showLegalLine ? (
                <TermsLine
                  mode="dark"
                  compact={cushion > 0}
                  onTerms={() => openDocument(termsUrl(language))}
                  onPrivacy={() => openDocument(privacyUrl(language))}
                />
              ) : null}
            </View>
          ) : undefined
        }
      >
        {body}
      </AuthSheet>
    </>
  )
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    width: 0,
    height: 0,
    overflow: 'hidden',
  },
  ghost: {
    alignSelf: 'center',
    marginTop: spacing[2],
  },
})
