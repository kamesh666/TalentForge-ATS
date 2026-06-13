import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './store/AuthContext';
import Navbar from './components/layout/Navbar';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/dashboard/Dashboard';
import JobList from './pages/jobs/JobList';
import JobDetail from './pages/jobs/JobDetail';
import PostJob from './pages/jobs/PostJob';
import EditJob from './pages/jobs/EditJob';
import MyJobs from './pages/jobs/MyJobs';
import MyApplications from './pages/applications/MyApplications';
import JobApplications from './pages/applications/JobApplications';

const PrivateRoute = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user } = useAuth();
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
};

function AppRoutes() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<Navigate to="/jobs" replace />} />

          <Route path="/login" element={
            <PublicRoute><Login /></PublicRoute>
          } />
          <Route path="/register" element={
            <PublicRoute><Register /></PublicRoute>
          } />

          <Route path="/jobs" element={<JobList />} />
          <Route path="/jobs/:id" element={<JobDetail />} />

          <Route path="/dashboard" element={
            <PrivateRoute><Dashboard /></PrivateRoute>
          } />

          {/* Recruiter routes */}
          <Route path="/jobs/new" element={
            <PrivateRoute roles={['RECRUITER', 'ADMIN']}><PostJob /></PrivateRoute>
          } />
          <Route path="/jobs/:id/edit" element={
            <PrivateRoute roles={['RECRUITER', 'ADMIN']}><EditJob /></PrivateRoute>
          } />
          <Route path="/my-jobs" element={
            <PrivateRoute roles={['RECRUITER', 'ADMIN']}><MyJobs /></PrivateRoute>
          } />
          <Route path="/jobs/:id/applications" element={
            <PrivateRoute roles={['RECRUITER', 'ADMIN']}><JobApplications /></PrivateRoute>
          } />

          {/* Candidate routes */}
          <Route path="/my-applications" element={
            <PrivateRoute roles={['CANDIDATE']}><MyApplications /></PrivateRoute>
          } />
        </Routes>
      </div>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
