import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import LogsPage from './pages/LogsPage'
import ChallengesPage from './pages/ChallengesPage'
import SuggestionsPage from './pages/SuggestionsPage'
import MeatlessChecklistPage from './pages/MeatlessChecklistPage'
import BikeTrackerPage from './pages/BikeTrackerPage'

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
      <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
      <Route path="/logs" element={<PrivateRoute><LogsPage /></PrivateRoute>} />
      <Route path="/challenges" element={<PrivateRoute><ChallengesPage /></PrivateRoute>} />
      <Route path="/challenges/:id/checklist" element={<PrivateRoute><MeatlessChecklistPage /></PrivateRoute>} />
      <Route path="/challenges/:id/tracker" element={<PrivateRoute><BikeTrackerPage /></PrivateRoute>} />
      <Route path="/suggestions" element={<PrivateRoute><SuggestionsPage /></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
