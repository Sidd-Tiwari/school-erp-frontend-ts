import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import type { Role } from '../../types/auth';

const navigationByRole: Record<Role, Array<{ to: string; label: string }>> = {
  ADMIN: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/students', label: 'Students' },
    { to: '/faculty', label: 'Faculty' },
    { to: '/attendance', label: 'Attendance' },
    { to: '/fees/structures', label: 'Fee Structures' },
    { to: '/fees/payments', label: 'Fee Payments' },
    { to: '/fees/defaulters', label: 'Defaulters' },
    { to: '/exams', label: 'Exams' },
    { to: '/timetable', label: 'Timetable' },
    { to: '/notices', label: 'Notices' },
    { to: '/grievances', label: 'Grievances' },
    { to: '/reports', label: 'Reports' },
    { to: '/profile', label: 'My Profile' }
  ],
  FACULTY: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/students', label: 'Students' },
    { to: '/faculty', label: 'Faculty' },
    { to: '/attendance', label: 'Attendance' },
    { to: '/fees/payments', label: 'Fee Payments' },
    { to: '/fees/defaulters', label: 'Defaulters' },
    { to: '/exams', label: 'Exams' },
    { to: '/timetable', label: 'Timetable' },
    { to: '/notices', label: 'Notices' },
    { to: '/grievances', label: 'Grievances' },
    { to: '/profile', label: 'My Profile' }
  ],
  STUDENT: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/attendance', label: 'My Attendance' },
    { to: '/fees/payments', label: 'My Fee Ledger' },
    { to: '/exams', label: 'Exams & Marksheet' },
    { to: '/timetable', label: 'Timetable' },
    { to: '/notices', label: 'Public Notices' },
    { to: '/grievances', label: 'My Grievances' },
    { to: '/profile', label: 'My Profile' }
  ]
};

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">School ERP</div>
        <div className="small muted">Role: {user.role}</div>
        <nav className="nav-list">
          {navigationByRole[user.role].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="small muted">Signed in as</div>
            <div className="topbar-user">{user.fullName}</div>
          </div>
          <div className="topbar-actions">
            <button className="btn secondary" onClick={() => navigate('/profile')}>Profile</button>
            <button className="btn secondary" onClick={() => navigate('/change-password')}>Change password</button>
            <button className="btn danger" onClick={logout}>Logout</button>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
