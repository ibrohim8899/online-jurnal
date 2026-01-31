import { Navigate, Route, Routes } from 'react-router-dom';
import RoleSelectPage from './pages/RoleSelectPage';
import SuperAdminDashboardPage from './pages/superAdmin/SuperAdminDashboardPage';
import TeacherListPage from './pages/superAdmin/TeacherListPage';
import TeacherCreatePage from './pages/superAdmin/TeacherCreatePage';
import SuperAdminGroupListPage from './pages/superAdmin/SuperAdminGroupListPage';
import AdminCreatePage from './pages/superAdmin/AdminCreatePage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import GroupListPage from './pages/admin/GroupListPage';
import GroupJournalPage from './pages/admin/GroupJournalPage';
import GroupPaymentsPage from './pages/admin/GroupPaymentsPage';
import StudentListPage from './pages/admin/StudentListPage';
import GroupCreatePage from './pages/admin/GroupCreatePage';
import TeacherDashboardPage from './pages/teacher/TeacherDashboardPage';
import TeacherGroupJournalPage from './pages/teacher/TeacherGroupJournalPage';
import { useAuth } from './context/AuthContext';
import { Loader } from './components/common/Loader';

function RequireRole({ role, children }: { role: 'super_admin' | 'admin' | 'teacher'; children: JSX.Element }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!user || user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RoleSelectPage />} />

      <Route
        path="/super-admin"
        element={
          <RequireRole role="super_admin">
            <SuperAdminDashboardPage />
          </RequireRole>
        }
      />

      <Route
        path="/super-admin/teachers"
        element={
          <RequireRole role="super_admin">
            <TeacherListPage />
          </RequireRole>
        }
      />

      <Route
        path="/super-admin/teachers/new"
        element={
          <RequireRole role="super_admin">
            <TeacherCreatePage />
          </RequireRole>
        }
      />

      <Route
        path="/super-admin/groups"
        element={
          <RequireRole role="super_admin">
            <SuperAdminGroupListPage />
          </RequireRole>
        }
      />

      <Route
        path="/super-admin/admins/new"
        element={
          <RequireRole role="super_admin">
            <AdminCreatePage />
          </RequireRole>
        }
      />

      <Route
        path="/admin"
        element={
          <RequireRole role="admin">
            <AdminDashboardPage />
          </RequireRole>
        }
      />

      <Route
        path="/admin/teachers"
        element={
          <RequireRole role="admin">
            <TeacherListPage />
          </RequireRole>
        }
      />

      <Route
        path="/admin/teachers/new"
        element={
          <RequireRole role="admin">
            <TeacherCreatePage />
          </RequireRole>
        }
      />

      <Route
        path="/admin/groups"
        element={
          <RequireRole role="admin">
            <GroupListPage />
          </RequireRole>
        }
      />

      <Route
        path="/admin/groups/new"
        element={
          <RequireRole role="admin">
            <GroupCreatePage />
          </RequireRole>
        }
      />

      <Route
        path="/admin/groups/:groupId/journal"
        element={
          <RequireRole role="admin">
            <GroupJournalPage />
          </RequireRole>
        }
      />

      <Route
        path="/admin/groups/:groupId/payments"
        element={
          <RequireRole role="admin">
            <GroupPaymentsPage />
          </RequireRole>
        }
      />

      <Route
        path="/admin/students"
        element={
          <RequireRole role="admin">
            <StudentListPage />
          </RequireRole>
        }
      />

      <Route
        path="/teacher"
        element={
          <RequireRole role="teacher">
            <TeacherDashboardPage />
          </RequireRole>
        }
      />

      <Route
        path="/teacher/groups/:groupId/journal"
        element={
          <RequireRole role="teacher">
            <TeacherGroupJournalPage />
          </RequireRole>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
