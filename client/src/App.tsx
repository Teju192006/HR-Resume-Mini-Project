import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from './store/authStore'

// Layouts
import AuthLayout from './layouts/AuthLayout'
import DashboardLayout from './layouts/DashboardLayout'

// Auth Pages
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'

// Candidate Pages
import CandidateDashboard from './pages/candidate/Dashboard'
import JobListings from './pages/candidate/JobListings'
import JobDetails from './pages/candidate/JobDetails'
import MyApplications from './pages/candidate/MyApplications'
import ApplicationDetails from './pages/candidate/ApplicationDetails'
import ResumeBuilder from './pages/candidate/ResumeBuilder'
import CoverLetterBuilder from './pages/candidate/CoverLetterBuilder'
import CVBuilder from './pages/candidate/CVBuilder'
import DocumentVault from './pages/candidate/DocumentVault'
import MyBlog from './pages/candidate/MyBlog'
import ProfilePage from './pages/candidate/ProfilePage'

// HR Manager Pages
import HRDashboard from './pages/hr/Dashboard'
import CandidatesList from './pages/hr/CandidatesList'
import JobPostings from './pages/hr/JobPostings'
import JobApplicants from './pages/hr/JobApplicants'
import TalentPool from './pages/hr/TalentPool'
import Analytics from './pages/hr/Analytics'
import CompanyProfile from './pages/hr/CompanyProfile'
import DocRequirements from './pages/hr/DocRequirements'

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard'
import Approvals from './pages/admin/Approvals'
import UserManagement from './pages/admin/UserManagement'
import SystemSettings from './pages/admin/SystemSettings'
import FraudDetection from './pages/admin/FraudDetection'

// Shared Pages
import NotFoundPage from './pages/NotFoundPage'

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        {/* Public Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            {/* Candidate Routes */}
            <Route path="/candidate/dashboard" element={<CandidateDashboard />} />
            <Route path="/candidate/jobs" element={<JobListings />} />
            <Route path="/candidate/jobs/:jobId" element={<JobDetails />} />
            <Route path="/candidate/applications" element={<MyApplications />} />
            <Route path="/candidate/applications/:appId" element={<ApplicationDetails />} />
            <Route path="/candidate/resume-builder" element={<ResumeBuilder />} />
            <Route path="/candidate/cover-letter-builder" element={<CoverLetterBuilder />} />
            <Route path="/candidate/cv-builder" element={<CVBuilder />} />
            <Route path="/candidate/vault" element={<DocumentVault />} />
            <Route path="/candidate/blog" element={<MyBlog />} />
            <Route path="/candidate/profile" element={<ProfilePage />} />

            {/* HR Manager Routes */}
            <Route path="/hr/dashboard" element={<HRDashboard />} />
            <Route path="/hr/candidates" element={<CandidatesList />} />
            <Route path="/hr/jobs" element={<JobPostings />} />
            <Route path="/hr/jobs/:jobId/applicants" element={<JobApplicants />} />
            <Route path="/hr/talent-pool" element={<TalentPool />} />
            <Route path="/hr/analytics" element={<Analytics />} />
            <Route path="/hr/company" element={<CompanyProfile />} />
            <Route path="/hr/doc-requirements" element={<DocRequirements />} />

            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/approvals" element={<Approvals />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/fraud" element={<FraudDetection />} />
            <Route path="/admin/settings" element={<SystemSettings />} />
          </Route>
        </Route>

        {/* Redirects */}
        <Route path="/" element={<RoleBasedRedirect />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

// Protected Route Component
function ProtectedRoute() {
  const { isAuthenticated } = useAuthStore()
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

// Role-based redirect
function RoleBasedRedirect() {
  const { isAuthenticated, user } = useAuthStore()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  switch (user?.role) {
    case 'Candidate':
      return <Navigate to="/candidate/dashboard" replace />
    case 'HR_Manager':
      return <Navigate to="/hr/dashboard" replace />
    case 'Admin':
      return <Navigate to="/admin/dashboard" replace />
    default:
      return <Navigate to="/login" replace />
  }
}

export default App
