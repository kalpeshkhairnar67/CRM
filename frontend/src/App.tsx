import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { SetupPage } from './pages/SetupPage';
import { UsersPage } from './pages/UsersPage';
import { AccountPage } from './pages/AccountPage';
import { AttendancePage } from './pages/AttendancePage';
import { CalendarPage } from './pages/CalendarPage';
import { LeavePage } from './pages/LeavePage';
import { MessagesPage } from './pages/MessagesPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { FeedPage } from './pages/FeedPage';
import { ProjectTaskPage } from './pages/ProjectTaskPage';
import { PeopleOperationsPage } from './pages/PeopleOperationsPage';
import { CollectionPage, PublicCollectionPage } from './pages/CollectionPage';
import { FinancePage } from './pages/FinancePage';
import type { ReactNode } from 'react';
import type { Role } from './types';

const ALL_ROLES: Role[] = ['ADMIN', 'HR', 'PROJECT_MANAGER', 'TEAM_LEADER', 'EMPLOYEE'];

function ProtectedRoute({ children, roles }: { children: ReactNode; roles?: Role[] }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="status-state" role="status">
        <h2>Loading your workspace…</h2>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <AppShell>{children}</AppShell>;
}

function AuthRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="status-state" role="status">
        <h2>Loading…</h2>
      </div>
    );
  }
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AuthRoute><LoginPage /></AuthRoute>} />
      <Route path="/setup" element={<AuthRoute><SetupPage /></AuthRoute>} />
      <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute roles={['ADMIN', 'HR']}><UsersPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><AccountPage mode="profile" /></ProtectedRoute>} />
      <Route path="/change-password" element={<ProtectedRoute><AccountPage mode="password" /></ProtectedRoute>} />
      <Route path="/attendance" element={<ProtectedRoute roles={ALL_ROLES}><AttendancePage /></ProtectedRoute>} />
      <Route path="/attendance-overview" element={<ProtectedRoute roles={['ADMIN', 'HR']}><AttendancePage teamMode /></ProtectedRoute>} />
      <Route path="/calendar" element={<ProtectedRoute roles={['ADMIN', 'HR']}><CalendarPage /></ProtectedRoute>} />
      <Route path="/leave" element={<ProtectedRoute roles={ALL_ROLES}><LeavePage /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute roles={ALL_ROLES}><NotificationsPage /></ProtectedRoute>} />
      <Route path="/messages" element={<ProtectedRoute roles={ALL_ROLES}><MessagesPage /></ProtectedRoute>} />
      <Route path="/feed" element={<ProtectedRoute roles={ALL_ROLES}><FeedPage /></ProtectedRoute>} />
      <Route path="/tasks" element={<ProtectedRoute roles={['ADMIN', 'PROJECT_MANAGER', 'TEAM_LEADER', 'EMPLOYEE']}><ProjectTaskPage /></ProtectedRoute>} />
      <Route path="/complaints" element={<ProtectedRoute roles={ALL_ROLES}><PeopleOperationsPage /></ProtectedRoute>} />
      <Route path="/performance" element={<ProtectedRoute roles={ALL_ROLES}><PeopleOperationsPage /></ProtectedRoute>} />
      <Route path="/hiring" element={<ProtectedRoute roles={['ADMIN', 'HR']}><PeopleOperationsPage /></ProtectedRoute>} />
      <Route path="/onboarding" element={<ProtectedRoute roles={ALL_ROLES}><PeopleOperationsPage /></ProtectedRoute>} />
      <Route path="/accounts" element={<ProtectedRoute roles={['ADMIN']}><FinancePage /></ProtectedRoute>} />
      <Route path="/collection" element={<ProtectedRoute roles={['ADMIN']}><CollectionPage /></ProtectedRoute>} />
      <Route path="/collection/submit/:token" element={<PublicCollectionPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
