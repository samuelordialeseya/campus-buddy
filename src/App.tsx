import { Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Dashboard } from './pages/Dashboard'
import { Tasks } from './pages/Tasks'
import { AIChat } from './pages/AIChat'
import { Planner } from './pages/Planner'
import { CalendarPage } from './pages/CalendarPage'
import { Login } from './pages/Login'

function AuthenticatedShell() {
  return (
    <AppProvider>
      <Layout />
    </AppProvider>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AuthenticatedShell />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/ai" element={<AIChat />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/calendar" element={<CalendarPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
