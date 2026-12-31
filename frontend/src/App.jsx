import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

import { AdminDashboard } from './pages/admin/AdminDashboard';
import { DepartmentsPage } from './pages/admin/DepartmentsPage';
import { OfficersPage } from './pages/admin/OfficersPage';
import { CitizensPage } from './pages/admin/CitizensPage';
import { AnalyticsPage } from './pages/admin/AnalyticsPage';

import { CitizenDashboard } from './pages/citizen/CitizenDashboard';
import { SubmitComplaintPage } from './pages/citizen/SubmitComplaintPage';
import { FeedbackPage } from './pages/citizen/FeedbackPage';

import { OfficerDashboard } from './pages/officer/OfficerDashboard';

import { ComplaintsPage } from './pages/shared/ComplaintsPage';
import { ComplaintDetailPage } from './pages/shared/ComplaintDetailPage';
import { ServiceRequestsPage } from './pages/shared/ServiceRequestsPage';
import { AnnouncementsPage } from './pages/shared/AnnouncementsPage';
import { ProfilePage } from './pages/shared/ProfilePage';
import { NotFoundPage } from './pages/shared/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" richColors closeButton />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Dashboard Shell */}
          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/departments"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <DepartmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/officers"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <OfficersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/citizens"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <CitizensPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'DEPARTMENT_OFFICER']}>
                  <AnalyticsPage />
                </ProtectedRoute>
              }
            />

            {/* Officer Routes */}
            <Route
              path="/officer"
              element={
                <ProtectedRoute allowedRoles={['DEPARTMENT_OFFICER']}>
                  <OfficerDashboard />
                </ProtectedRoute>
              }
            />

            {/* Citizen Routes */}
            <Route
              path="/citizen"
              element={
                <ProtectedRoute allowedRoles={['CITIZEN']}>
                  <CitizenDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/citizen/report"
              element={
                <ProtectedRoute allowedRoles={['CITIZEN', 'ADMIN']}>
                  <SubmitComplaintPage />
                </ProtectedRoute>
              }
            />

            {/* Shared Authenticated Routes */}
            <Route path="/complaints" element={<ComplaintsPage />} />
            <Route path="/complaints/:id" element={<ComplaintDetailPage />} />
            <Route path="/services" element={<ServiceRequestsPage />} />
            <Route path="/announcements" element={<AnnouncementsPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
