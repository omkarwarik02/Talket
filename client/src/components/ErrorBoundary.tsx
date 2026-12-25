import { Component, type ReactNode } from 'react'

/** Shows `fallback` in place of its children when one of them breaks. The rest of the page carries on. */
class ErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { hasFailed: boolean }> {
  state = { hasFailed: false }

  static getDerivedStateFromError() {
    return { hasFailed: true }
  }

  render() {
    return this.state.hasFailed ? this.props.fallback : this.props.children
  }
}

export default ErrorBoundary
