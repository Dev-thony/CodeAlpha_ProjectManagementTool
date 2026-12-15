import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Shell } from '@/components/Shell'
import { ErrorState } from '@/components/Status'

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) console.error(error, info.componentStack)
  }

  render() {
    if (this.state.failed) {
      return (
        <Shell>
          <h1 className="mb-4 text-3xl font-semibold">TaskFlow</h1>
          <ErrorState
            title="TaskFlow could not start"
            detail="Check the frontend configuration, then reload the page."
          />
        </Shell>
      )
    }

    return this.props.children
  }
}
