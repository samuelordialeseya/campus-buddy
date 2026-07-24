import { Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { Layout } from './components/Layout'
import { ProtectedRoute, BlockGuard } from './components/ProtectedRoute'
import { Dashboard } from './pages/Dashboard'
import { Tasks } from './pages/Tasks'
import { Onboarding } from './pages/Onboarding'
import { Members } from './pages/Members'
import { Subjects } from './pages/Subjects'
import { Homework } from './pages/Homework'
import { Announcements } from './pages/Announcements'
import { Files } from './pages/Files'
import { CalendarPage } from './pages/CalendarPage'


// Test comment to verify git config user.email changes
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
            <Route path="/homework" element={<Homework />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/announcements" element={<Announcements />} />

            <Route path="/members" element={<Members />} />
            <Route path="/subjects" element={<Subjects />} />
            <Route path="/files" element={<Files />} />
            <Route path="/calendar" element={<CalendarPage />} />


          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
