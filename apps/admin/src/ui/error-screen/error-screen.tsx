import { TextButton } from '../text-button'
import './error-screen.css'

interface ErrorScreenProps {
  message: string
  detail?: string
}

export const ErrorScreen = ({ message, detail }: ErrorScreenProps) => (
  <main className="error-screen">
    <p className="t-panel-title">{message}</p>
    {detail && <p className="t-meta error-screen__detail">{detail}</p>}
    <TextButton onClick={() => window.location.reload()}>Reload</TextButton>
  </main>
)
