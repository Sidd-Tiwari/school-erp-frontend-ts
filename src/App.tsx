import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { ProtectedRoute } from './features/auth/ProtectedRoute';
import { LoginPage } from './features/auth/LoginPage';
import { ChangePasswordPage } from './pages/account/ChangePasswordPage';
import { ProfilePage } from './pages/account/ProfilePage';
import { AttendancePage } from './pages/attendance/AttendancePage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { ExamsPage } from './pages/exams/ExamsPage';
import { FacultyListPage } from './pages/faculty/FacultyListPage';
import { FeeDefaultersPage } from './pages/fees/FeeDefaultersPage';
import { FeePaymentsPage } from './pages/fees/FeePaymentsPage';
import { FeeStructuresPage } from './pages/fees/FeeStructuresPage';
import { GrievancesPage } from './pages/grievances/GrievancesPage';
import { NoticesPage } from './pages/notices/NoticesPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { StudentFormPage } from './pages/students/StudentFormPage';
import { StudentsListPage } from './pages/students/StudentsListPage';
import { TimetablePage } from './pages/timetable/TimetablePage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/fees/payments" element={<FeePaymentsPage />} />
          <Route path="/exams" element={<ExamsPage />} />
          <Route path="/timetable" element={<TimetablePage />} />
          <Route path="/notices" element={<NoticesPage />} />
          <Route path="/grievances" element={<GrievancesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/change-password" element={<ChangePasswordPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'FACULTY']} />}>
        <Route element={<AppShell />}>
          <Route path="/students" element={<StudentsListPage />} />
          <Route path="/students/new" element={<StudentFormPage />} />
          <Route path="/students/:id/edit" element={<StudentFormPage />} />
          <Route path="/faculty" element={<FacultyListPage />} />
          <Route path="/fees/defaulters" element={<FeeDefaultersPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route element={<AppShell />}>
          <Route path="/fees/structures" element={<FeeStructuresPage />} />
          <Route path="/reports" element={<ReportsPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
