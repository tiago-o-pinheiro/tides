import { useCallback, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { GoogleSignInView } from '../../onboarding'
import { EmailAuthSheet } from '../components/email-auth-sheet'
import { useCandidatePasswordGuard } from '../hooks/use-candidate-password-guard'

export const LoginView = () => {
  useCandidatePasswordGuard()
  const [isEmailOpen, setIsEmailOpen] = useState(false)
  const handleOpen = useCallback(() => {
    setIsEmailOpen(true)
  }, [])
  const handleClose = useCallback(() => {
    setIsEmailOpen(false)
  }, [])

  return (
    <View style={styles.root}>
      <GoogleSignInView onEmail={handleOpen} />
      <EmailAuthSheet visible={isEmailOpen} onClose={handleClose} />
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
})
