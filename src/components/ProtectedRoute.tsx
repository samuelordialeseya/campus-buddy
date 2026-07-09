import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { useApp } from '../context/useApp'

export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="cb-auth-splash" role="status" aria-live="polite">
        <div className="cb-auth-splash__orb" />
        <p>Loading…</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

/**
 * Sits inside the authenticated shell. Redirects users who have no block yet
 * to /onboarding, and prevents users with a block from accessing /onboarding.
 */
export function BlockGuard() {
  const { dataReady, activeBlockId } = useApp()
  const location = useLocation()
  const isOnboarding = location.pathname === '/onboarding'

  // Wait for Firestore data before deciding
  if (!dataReady) {
    return (
      <div className="cb-auth-splash" role="status" aria-live="polite">
        <div className="cb-auth-splash__orb" />
      </div>
    )
  }

  // No block → force onboarding
  if (!activeBlockId && !isOnboarding) {
    return <Navigate to="/onboarding" replace />
  }

  // Has block → onboarding is unnecessary
  if (activeBlockId && isOnboarding) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
