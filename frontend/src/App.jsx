import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'

// Pages
import HomePage from './pages/HomePage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

// Shared pages
import DashboardPage from './pages/DashboardPage'
import BookingsPage from './pages/BookingsPage'
import ReportsPage from './pages/ReportsPage'
import SettingsPage from './pages/SettingsPage'

// Owner pages
import MachineryListingsPage from './pages/MachineryListingsPage'

// Admin pages
import UsersPage from './pages/UsersPage'
import OwnersPage from './pages/OwnersPage'
import PaymentsPage from './pages/PaymentsPage'

// Customer pages
import RentMachinePage from './pages/RentMachinePage'
import CustomerDashboardPage from './pages/CustomerDashboardPage'

// Driver pages
import DriverDashboardPage from './pages/DriverDashboardPage'

// Layout
import DashboardLayout from './components/layout/DashboardLayout'

// Guard for authenticated users
function RequireAuth({ children, allowedRoles }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f5f7fa]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-neutral-500 text-sm">Loading...</span>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to appropriate dashboard based on role
    const roleRoutes = {
      admin: '/admin/dashboard',
      owner: '/owner/dashboard',
      customer: '/customer/dashboard',
      driver: '/driver/dashboard',
    }
    return <Navigate to={roleRoutes[user.role] || '/login'} />
  }

  return children
}

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Customer Dashboard */}
      <Route path="/customer" element={
        <RequireAuth allowedRoles={['customer']}>
          <DashboardLayout />
        </RequireAuth>
      }>
        <Route index element={<Navigate to="/customer/dashboard" />} />
        <Route path="dashboard" element={<CustomerDashboardPage />} />
        <Route path="rent-machines" element={<RentMachinePage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Owner Dashboard */}
      <Route path="/owner" element={
        <RequireAuth allowedRoles={['owner']}>
          <DashboardLayout />
        </RequireAuth>
      }>
        <Route index element={<Navigate to="/owner/dashboard" />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="machines" element={<MachineryListingsPage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Admin Dashboard */}
      <Route path="/admin" element={
        <RequireAuth allowedRoles={['admin']}>
          <DashboardLayout />
        </RequireAuth>
      }>
        <Route index element={<Navigate to="/admin/dashboard" />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="machinery" element={<MachineryListingsPage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="owners" element={<OwnersPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Driver Dashboard */}
      <Route path="/driver" element={
        <RequireAuth allowedRoles={['driver']}>
          <DashboardLayout />
        </RequireAuth>
      }>
        <Route index element={<Navigate to="/driver/dashboard" />} />
        <Route path="dashboard" element={<DriverDashboardPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Legacy redirect */}
      <Route path="/dashboard" element={<Navigate to="/customer/dashboard" />} />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App