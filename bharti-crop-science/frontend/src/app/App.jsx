import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import { LoadingState } from '../components/UI';

import LoginPage from '../features/auth/LoginPage';
import ProfilePage from '../features/auth/ProfilePage';
import NotFoundPage from '../features/auth/NotFoundPage';
import UnauthorizedPage from '../features/auth/UnauthorizedPage';

import EmployeeOverviewPage from '../features/employees/EmployeeOverviewPage';
import EmployeeAttendancePage from '../features/attendance/EmployeeAttendancePage';
import EmployeeOrdersPage from '../features/orders/EmployeeOrdersPage';
import EmployeeCollectionsPage from '../features/collections/EmployeeCollectionsPage';

import AdminOverviewPage from '../features/admin/AdminOverviewPage';
import AdminEmployeesPage from '../features/admin/AdminEmployeesPage';
import AdminAttendancePage from '../features/admin/AdminAttendancePage';
import AdminOrdersPage from '../features/admin/AdminOrdersPage';
import AdminCollectionsPage from '../features/admin/AdminCollectionsPage';
import AdminReportsPage from '../features/reports/AdminReportsPage';
import AdminAuditLogsPage from '../features/admin/AdminAuditLogsPage';

function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingState text="Checking session..." />;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return children;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingState text="Loading..." />;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/employee'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverviewPage />} />
            <Route path="employees" element={<AdminEmployeesPage />} />
            <Route path="attendance" element={<AdminAttendancePage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="collections" element={<AdminCollectionsPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
          </Route>

          {/* Employee Routes */}
          <Route
            path="/employee"
            element={
              <ProtectedRoute allowedRoles={['employee']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<EmployeeOverviewPage />} />
            <Route path="attendance" element={<EmployeeAttendancePage />} />
            <Route path="orders" element={<EmployeeOrdersPage />} />
            <Route path="collections" element={<EmployeeCollectionsPage />} />
          </Route>

          {/* Shared Profile Route */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
