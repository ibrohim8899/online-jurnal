import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/roles';

interface Props {
  title: string;
  children: ReactNode;
}

function navItemsForRole(role: UserRole | null) {
  if (role === 'super_admin') {
    return [
      { to: '/super-admin', label: 'Bosh panel' },
      { to: '/super-admin/teachers', label: "O'qituvchilar" },
      { to: '/super-admin/groups', label: 'Guruhlar' },
      { to: '/super-admin/admins/new', label: 'Admin yaratish' },
    ];
  }
  if (role === 'admin') {
    return [
      { to: '/admin', label: 'Bosh panel' },
      { to: '/admin/teachers', label: "O'qituvchilar" },
      { to: '/admin/groups', label: 'Guruhlar' },
      { to: '/admin/students', label: "O'quvchilar" },
    ];
  }
  if (role === 'teacher') {
    return [
      { to: '/teacher', label: 'Mening darslarim' },
    ];
  }
  return [];
}

export function DashboardLayout({ title, children }: Props) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const items = navItemsForRole(user?.role ?? null);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-56 border-r bg-white">
        <div className="border-b px-4 py-4 text-sm font-semibold">Jurnal</div>
        <nav className="px-2 py-4 text-sm">
          {items.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`block rounded px-3 py-2 ${
                  active ? 'bg-blue-50 text-blue-600' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b bg-white px-4 py-3 text-sm">
          <div className="font-semibold">{title}</div>
          <div className="flex items-center gap-3">
            {user && (
              <div className="text-xs text-slate-600">
                <div>{user.fullName || user.email}</div>
                <div className="capitalize text-slate-400">{user.role || 'role yo\'q'}</div>
              </div>
            )}
            <button
              onClick={logout}
              className="rounded border px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Chiqish
            </button>
          </div>
        </header>

        <main className="flex-1 bg-slate-50 p-4 text-sm">{children}</main>
      </div>
    </div>
  );
}
