import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'

function App() {
  // Always read fresh values directly from storage so navigation guards
  // reflect the latest state (e.g. after Onboarding sets onboarded: true).
  const lsUser = typeof window !== 'undefined'
    ? JSON.parse(localStorage.getItem('mydiary_user') || 'null') as null | { name: string; onboarded: boolean }
    : null
  const ssUser = typeof window !== 'undefined'
    ? JSON.parse(sessionStorage.getItem('mydiary_user') || 'null') as null | { name: string; onboarded: boolean }
    : null
  const user = lsUser || ssUser

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />
        <Route
          path="/onboarding"
          element={user ? <Onboarding /> : <Navigate to="/auth" />}
        />
        <Route
          path="/dashboard"
          element={user?.onboarded ? <Dashboard /> : user ? <Navigate to="/onboarding" /> : <Navigate to="/auth" />}
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
