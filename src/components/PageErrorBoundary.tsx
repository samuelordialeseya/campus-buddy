import React from 'react'

interface Props { children: React.ReactNode }
interface State { hasError: boolean; error: Error | null }

export class PageErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[PageErrorBoundary] Caught error:', error, info)
  }

  componentDidUpdate(prevProps: Props) {
    // Reset error state when navigating to a new page (children change)
    if (prevProps.children !== this.props.children && this.state.hasError) {
      this.setState({ hasError: false, error: null })
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', height: '100%', gap: '16px',
          color: 'var(--cb-text)', padding: '40px'
        }}>
          <div style={{ fontSize: '2.5rem' }}>⚠️</div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--cb-heading)', margin: 0 }}>
            Something went wrong
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--cb-text-soft)', margin: 0, textAlign: 'center' }}>
            {this.state.error?.message ?? 'An unexpected error occurred on this page.'}
          </p>
          <button
            className="cb-btn cb-btn--primary"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Try Again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
