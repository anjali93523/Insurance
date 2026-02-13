import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import Layout from '../components/Layout';

// Public pages
import Login from '../pages/Login';
import Register from '../pages/Register';

// Customer pages
import Dashboard from '../pages/Dashboard';
import Policies from '../pages/Policies';
import MyPolicies from '../pages/MyPolicies';
import Claims from '../pages/Claims';
import Payments from '../pages/Payments';
import Support from '../pages/Support';
import Notifications from '../pages/Notifications';

// Admin pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminUsers from '../pages/admin/AdminUsers';
import AdminPolicies from '../pages/admin/AdminPolicies';
import AdminClaims from '../pages/admin/AdminClaims';
import AdminPayments from '../pages/admin/AdminPayments';
import AdminTickets from '../pages/admin/AdminTickets';
import AdminNotifications from '../pages/admin/AdminNotifications';

// Role constants matching backend
const ROLE_ADMIN = 'ROLE_ADMIN';
const ROLE_USER = 'ROLE_USER';

// Unauthorized page
const Unauthorized = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-100">
    <div className="text-center">
      <h1 className="text-6xl font-bold text-red-500 mb-4">403</h1>
      <h2 className="text-2xl font-semibold text-gray-800 mb-2">Access Denied</h2>
      <p className="text-gray-600 mb-6">You don't have permission to access this page.</p>
      <a 
        href="/"
        className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
      >
        Go to Home
      </a>
    </div>
  </div>
);

// Not found page
const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-100">
    <div className="text-center">
      <h1 className="text-6xl font-bold text-gray-400 mb-4">404</h1>
      <h2 className="text-2xl font-semibold text-gray-800 mb-2">Page Not Found</h2>
      <p className="text-gray-600 mb-6">The page you're looking for doesn't exist.</p>
      <a 
        href="/"
        className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
      >
        Go to Home
      </a>
    </div>
  </div>
);

const AppRoutes = () => {
  const { user, isAuthenticated } = useAuth();

  // Determine home route based on role
  const getHomeRoute = () => {
    if (!isAuthenticated) return '/login';
    if (user?.role === ROLE_ADMIN) return '/admin/dashboard';
    return '/dashboard';
  };

  return (
    <Routes>
      {/* Public Routes */}
      <Route 
        path="/login" 
        element={
          isAuthenticated ? <Navigate to={getHomeRoute()} replace /> : <Login />
        } 
      />
      <Route 
        path="/register" 
        element={
          isAuthenticated ? <Navigate to={getHomeRoute()} replace /> : <Register />
        } 
      />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Customer Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={[ROLE_USER]}>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/policies"
        element={
          <ProtectedRoute allowedRoles={[ROLE_USER]}>
            <Layout>
              <Policies />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-policies"
        element={
          <ProtectedRoute allowedRoles={[ROLE_USER]}>
            <Layout>
              <MyPolicies />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/claims"
        element={
          <ProtectedRoute allowedRoles={[ROLE_USER]}>
            <Layout>
              <Claims />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/payments"
        element={
          <ProtectedRoute allowedRoles={[ROLE_USER]}>
            <Layout>
              <Payments />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/support"
        element={
          <ProtectedRoute allowedRoles={[ROLE_USER]}>
            <Layout>
              <Support />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute allowedRoles={[ROLE_USER, ROLE_ADMIN]}>
            <Layout>
              <Notifications />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={[ROLE_ADMIN]}>
            <Layout>
              <AdminDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={[ROLE_ADMIN]}>
            <Layout>
              <AdminUsers />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/policies"
        element={
          <ProtectedRoute allowedRoles={[ROLE_ADMIN]}>
            <Layout>
              <AdminPolicies />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/claims"
        element={
          <ProtectedRoute allowedRoles={[ROLE_ADMIN]}>
            <Layout>
              <AdminClaims />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/payments"
        element={
          <ProtectedRoute allowedRoles={[ROLE_ADMIN]}>
            <Layout>
              <AdminPayments />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/tickets"
        element={
          <ProtectedRoute allowedRoles={[ROLE_ADMIN]}>
            <Layout>
              <AdminTickets />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/notifications"
        element={
          <ProtectedRoute allowedRoles={[ROLE_ADMIN]}>
            <Layout>
              <AdminNotifications />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Root redirect */}
      <Route 
        path="/" 
        element={<Navigate to={getHomeRoute()} replace />} 
      />

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
