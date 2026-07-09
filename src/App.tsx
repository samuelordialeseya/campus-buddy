import { Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { Layout } from './components/Layout'
import { ProtectedRoute, BlockGuard } from './components/ProtectedRoute'
import { Dashboard } from './pages/Dashboard'
import { Tasks } from './pages/Tasks'
import { Onboarding } from './pages/Onboarding'
import { Members } from './pages/Members'
import { Subjects } from './pages/Subjects'
import { Curriculum } from './pages/Curriculum'
import { Login } from './pages/Login'

function AuthenticatedShell() {
  return (
    <AppProvider>
      <Layout />
    </AppProvider>
  )
}

function OnboardingShell() {
  return (
    <AppProvider>
      <BlockGuard />
    </AppProvider>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Onboarding: authenticated but block-gated */}
      <Route element={<ProtectedRoute />}>
        <Route element={<OnboardingShell />}>
          <Route path="/onboarding" element={<Onboarding />} />
        </Route>
      </Route>

      {/* Main app: authenticated + must have block */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AuthenticatedShell />}>
          <Route element={<BlockGuard />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/members" element={<Members />} />
            <Route path="/subjects" element={<Subjects />} />
            <Route path="/curriculum" element={<Curriculum />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
