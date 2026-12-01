import { Component, type ReactNode } from 'react'
import { ErrorScreen } from '../error-screen'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return <ErrorScreen message="The admin didn't load." />
    }
    return this.props.children
  }
}
