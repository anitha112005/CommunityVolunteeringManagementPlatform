import { Routes, Route, Navigate } from 'react-router-dom'
import './styles/site.css'
import { useAuth } from './context/AuthContext'
import MainLayout from './components/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'
import Landing from './pages/Landing'
import AuthLogin from './pages/AuthLogin'
import AuthSignup from './pages/AuthSignup'
import Home from './pages/Home'
import VolunteerDashboard from './pages/VolunteerDashboard'
import OrganizerDashboard from './pages/OrganizerDashboard'
import NGODashboard from './pages/NGODashboard'
import AdminDashboard from './pages/AdminDashboard'
import ProfilePage from './pages/ProfilePage'
import Dashboard from './pages/Dashboard'
import CreateEvent from './pages/CreateEvent'
import ManageVolunteers from './pages/ManageVolunteers'
import MyRegistrations from './pages/MyRegistrations'
import Notifications from './pages/Notifications'
import Settings from './pages/Settings'
import NGOVolunteers from './pages/NGOVolunteers'
import NGOOrganizers from './pages/NGOOrganizers'
import NGOEventGallery from './pages/NGOEventGallery'
import MyEvents from './pages/MyEvents'
import EventDetails from './pages/EventDetails'
import VolunteerEventDetails from './pages/VolunteerEventDetails'
import GamificationDashboard from './pages/GamificationDashboard'
import EventQRCodes from './pages/EventQRCodes'
import QRScanner from './pages/QRScanner'
import AnalyticsDashboard from './pages/AnalyticsDashboard'
import LeaderboardPage from './pages/LeaderboardPage'

function App() {
  const { user, isAuthenticated, loading } = useAuth()

  // Show loading screen while checking authentication
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '24px'
      }}>
        <div>🔄 Loading CVMP...</div>
      </div>
    )
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/landing" element={<Landing />} />
      <Route path="/login" element={<AuthLogin />} />
      <Route path="/signup" element={<AuthSignup />} />

      {/* Protected Routes with MainLayout (YouTube-like structure) */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        {/* Role-based Dashboard Routes */}
        <Route
          path="dashboard"
          element={
            user?.role === 'Volunteer' ? <VolunteerDashboard /> :
            user?.role === 'Organizer' ? <OrganizerDashboard /> :
            user?.role === 'NGO' ? <NGODashboard /> :
            user?.role === 'Admin' ? <AdminDashboard /> :
            <Navigate to="/login" replace />
          }
        />

        {/* Common Routes */}
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<Settings />} />
        <Route path="events" element={<Home />} />
        <Route path="events/:id" element={<EventDetails />} />
        <Route path="registered-events/:eventId" element={
          <ProtectedRoute allowedRoles={['Volunteer']}>
            <VolunteerEventDetails />
          </ProtectedRoute>
        } />
        {/* Volunteer & Organizer Routes */}
        <Route path="leaderboard" element={<LeaderboardPage />} />
        <Route
          path="gamification"
          element={
            <ProtectedRoute allowedRoles={['Volunteer']}>
              <GamificationDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="notifications"
          element={
            <ProtectedRoute allowedRoles={['Volunteer', 'Organizer']}>
              <Notifications />
            </ProtectedRoute>
          }
        />
        <Route
          path="my-registrations"
          element={
            <ProtectedRoute allowedRoles={['Volunteer']}>
              <MyRegistrations />
            </ProtectedRoute>
          }
        />
        <Route
          path="attendance"
          element={
            <ProtectedRoute allowedRoles={['Volunteer']}>
              <QRScanner />
            </ProtectedRoute>
          }
        />
        <Route
          path="certificates"
          element={
            <ProtectedRoute allowedRoles={['Volunteer']}>
              <div className="dashboard">
                <h1 className="dashboard-title">My Certificates</h1>
                <p>Coming soon - View and download your certificates</p>
              </div>
            </ProtectedRoute>
          }
        />

        {/* QR Scanner Routes */}
        <Route path="scan" element={<QRScanner />} />
        <Route path="scan/:code" element={<QRScanner />} />

        {/* Organizer/NGO Routes */}
        <Route
          path="events/:eventId/qr-codes"
          element={
            <ProtectedRoute allowedRoles={['Organizer', 'NGO', 'Admin']}>
              <EventQRCodes />
            </ProtectedRoute>
          }
        />
        <Route
          path="create-event"
          element={
            <ProtectedRoute allowedRoles={['Organizer', 'NGO', 'Admin']}>
              <CreateEvent />
            </ProtectedRoute>
          }
        />
        <Route
          path="my-events"
          element={
            <ProtectedRoute allowedRoles={['Organizer', 'NGO', 'Admin']}>
              <MyEvents />
            </ProtectedRoute>
          }
        />
        <Route
          path="volunteers"
          element={
            <ProtectedRoute allowedRoles={['Organizer', 'NGO', 'Admin']}>
              <ManageVolunteers />
            </ProtectedRoute>
          }
        />

        {/* NGO/Admin Routes */}
        <Route
          path="ngo-volunteers"
          element={
            <ProtectedRoute allowedRoles={['NGO', 'Admin']}>
              <NGOVolunteers />
            </ProtectedRoute>
          }
        />
        <Route
          path="ngo-organizers"
          element={
            <ProtectedRoute allowedRoles={['NGO', 'Admin']}>
              <NGOOrganizers />
            </ProtectedRoute>
          }
        />
        <Route
          path="event-gallery"
          element={
            <ProtectedRoute allowedRoles={['NGO', 'Admin']}>
              <NGOEventGallery />
            </ProtectedRoute>
          }
        />
        <Route
          path="analytics"
          element={
            <ProtectedRoute allowedRoles={['Organizer', 'NGO', 'Admin']}>
              <AnalyticsDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin Only Routes */}
        <Route
          path="users"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <div className="dashboard">
                <h1 className="dashboard-title">User Management</h1>
                <p>Coming soon - Manage all users</p>
              </div>
            </ProtectedRoute>
          }
        />
        <Route
          path="ngo-approvals"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <div className="dashboard">
                <h1 className="dashboard-title">NGO Approvals</h1>
                <p>Coming soon - Approve or reject NGO accounts</p>
              </div>
            </ProtectedRoute>
          }
        />
        <Route
          path="settings"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <div className="dashboard">
                <h1 className="dashboard-title">System Settings</h1>
                <p>Coming soon - Configure platform settings</p>
              </div>
            </ProtectedRoute>
          }
        />

        {/* Legacy route for old Dashboard component */}
        <Route path="old-dashboard" element={<Dashboard />} />
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
