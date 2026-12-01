import { useGoogleSignIn } from '../../core/use-google-sign-in'
import { Icon } from '../../ui/icon'
import { TextButton } from '../../ui/text-button'
import { useGoogleButton } from './hooks/use-google-button'
import './login.css'

interface LoginProps {
  sessionExpired: boolean
}

export const Login = ({ sessionExpired }: LoginProps) => {
  const { signInError, isExchanging, exchange, clearSignInError } = useGoogleSignIn()
  const showButton = signInError !== 'unauthorized' && !isExchanging
  const { containerRef } = useGoogleButton({
    onCredential: (idToken) => void exchange(idToken),
    enabled: showButton,
  })

  return (
    <main className="login">
      <div className="login__plate">
        <Icon name="crescent" size="mark-large" />
        <div className="login__heading">
          <h1 className="t-subheading">Tides admin</h1>
          <p className="t-meta">Authorized accounts only.</p>
        </div>

        {sessionExpired && !signInError && (
          <p className="t-body login__line">Your session ended. Sign in again.</p>
        )}

        {isExchanging && (
          <p className="t-body login__line" role="status">
            Signing in
          </p>
        )}

        {signInError === 'unauthorized' && (
          <div className="login__refusal">
            <p className="t-body login__line">This account isn't authorized for the admin.</p>
            <TextButton onClick={clearSignInError}>Try a different account</TextButton>
          </div>
        )}

        {showButton && (
          <>
            {signInError === 'failed' && (
              <p className="t-body login__line">Sign-in didn't go through. Try again.</p>
            )}
            <div className="login__google" ref={containerRef} />
          </>
        )}
      </div>
    </main>
  )
}
