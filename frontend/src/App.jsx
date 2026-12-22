import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'

import { AuthProvider } from './context/AuthContext'
import { LanguageProvider } from './context/LanguageContext'
import { ToastProvider } from './components/common/Toast'

import ProtectedRoute from './routes/ProtectedRoute'
import AppShell from './components/layout/AppShell'


// --------------------------------------------------
// LAZY-LOADED AUTHENTICATION PAGES
// --------------------------------------------------

const Login = lazy(() => import('./pages/Auth/Login'))
const Register = lazy(() => import('./pages/Auth/Register'))
const CitizenSOS = lazy(() => import('./pages/CitizenSOS'))
const SOSManagement = lazy(() => import('./pages/SOSManagement'))
// --------------------------------------------------
// LAZY-LOADED APPLICATION PAGES
// --------------------------------------------------

const Dashboard = lazy(() => import('./pages/Dashboard'))
const EmergencyAnalyzer = lazy(() => import('./pages/EmergencyAnalyzer'))
const Warehouses = lazy(() => import('./pages/Warehouses'))
const ResourceAllocation = lazy(() => import('./pages/ResourceAllocation'))
const MissingPersons = lazy(() => import('./pages/MissingPersons'))
const Volunteers = lazy(() => import('./pages/Volunteers'))
const Notifications = lazy(() => import('./pages/Notifications'))
const ActivityHistory = lazy(() => import('./pages/ActivityHistory'))
const Profile = lazy(() => import('./pages/Profile'))

// --------------------------------------------------
// PAGE LOADER
// --------------------------------------------------

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-slate-50">

      <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

      <p className="mt-4 text-sm font-medium text-slate-600">
        Loading page...
      </p>

    </div>
  )
}

// --------------------------------------------------
// APPLICATION ROUTES
// --------------------------------------------------

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>

      <Routes>

        {/* ----------------------------------------
            PUBLIC ROUTES
        ---------------------------------------- */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />
        <Route
  path="/sos"
  element={<CitizenSOS />}
/>



        {/* ----------------------------------------
            PROTECTED APPLICATION ROUTES
        ---------------------------------------- */}

        <Route
          path="/*"
          element={
            <ProtectedRoute>

              <AppShell>

                <Routes>

                  {/* Dashboard */}
                  <Route
                    path="/"
                    element={<Dashboard />}
                  />

                  {/* Emergency Analyzer */}
                  <Route
                    path="/emergency-analyzer"
                    element={<EmergencyAnalyzer />}
                  />

                  {/* Warehouse Management */}
                  <Route
                    path="/warehouses"
                    element={<Warehouses />}
                  />

                  {/* Resource Allocation */}
                  <Route
                    path="/resource-allocation"
                    element={<ResourceAllocation />}
                  />

                  {/* Missing Persons */}
                  <Route
                    path="/missing-persons"
                    element={<MissingPersons />}
                  />

                  {/* Volunteer Management */}
                  <Route
                    path="/volunteers"
                    element={<Volunteers />}
                  />

                  {/* Notifications */}
                  <Route
                    path="/notifications"
                    element={<Notifications />}
                  />

                  {/* Activity History */}
                  <Route
                    path="/activity"
                    element={<ActivityHistory />}
                  />

                  {/* User Profile */}
                  <Route
                    path="/profile"
                    element={<Profile />}
                  />

                  {/* Invalid Routes */}
                  <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                  />
                  {/* SOS Management */}
<Route
  path="/sos-management"
  element={<SOSManagement />}
/>

                </Routes>

              </AppShell>

            </ProtectedRoute>
          }
        />

      </Routes>

    </Suspense>
  )
}

// --------------------------------------------------
// MAIN APPLICATION
// --------------------------------------------------

export default function App() {

  return (

    <BrowserRouter>

      <AuthProvider>

        <LanguageProvider>

          <ToastProvider>

            <AppRoutes />

          </ToastProvider>

        </LanguageProvider>

      </AuthProvider>

    </BrowserRouter>

  )
}