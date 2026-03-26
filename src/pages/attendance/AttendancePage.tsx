import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { PageHeader } from '../../components/common/PageHeader';
import { useAuth } from '../../features/auth/AuthContext';
import { attendanceApi } from '../../services/attendance';
import { studentApi } from '../../services/students';
import type { AttendanceStatus } from '../../types/attendance';

const statuses: AttendanceStatus[] = ['PRESENT', 'ABSENT', 'LATE', 'LEAVE'];

export function AttendancePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [summaryRange, setSummaryRange] = useState({ studentId: '', from: '', to: '' });
  const [selectedClass] = useState('10');
  const [selectedSection] = useState('A');
  const [marks, setMarks] = useState<Record<number, AttendanceStatus>>({});

  const studentsQuery = useQuery({
    queryKey: ['attendance-students', selectedClass, selectedSection],
    queryFn: () => studentApi.list({ className: selectedClass, section: selectedSection, page: 0, size: 100 })
  });

  const recordsQuery = useQuery({
    queryKey: ['attendance-records', date],
    queryFn: () => attendanceApi.getByDate(date)
  });

  const summaryQuery = useQuery({
    queryKey: ['attendance-summary', summaryRange],
    queryFn: () => attendanceApi.getSummary(Number(summaryRange.studentId), summaryRange.from, summaryRange.to),
    enabled: Boolean(summaryRange.studentId && summaryRange.from && summaryRange.to)
  });

  const markMutation = useMutation({
    mutationFn: () => attendanceApi.mark({
      attendanceDate: date,
      records: Object.entries(marks).map(([studentId, status]) => ({ studentId: Number(studentId), status }))
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-records'] });
    }
  });

  if (studentsQuery.isLoading || recordsQuery.isLoading) return <LoadingScreen label="Loading attendance..." />;
  if (studentsQuery.isError) return <ErrorState detail={(studentsQuery.error as Error).message} />;
  if (recordsQuery.isError) return <ErrorState detail={(recordsQuery.error as Error).message} />;

  return (
    <div className="stack-lg">
      <PageHeader title="Attendance" subtitle="Faculty and admin can mark attendance. Students can only view their summary." />

      {(user?.role === 'ADMIN' || user?.role === 'FACULTY') && (
        <div className="card stack-md">
          <div className="filters-row">
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <Button type="button" onClick={() => markMutation.mutate()} loading={markMutation.isPending}>Save attendance</Button>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Admission</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(studentsQuery.data?.data.content ?? []).map((student) => (
                  <tr key={student.id}>
                    <td>{student.fullName}</td>
                    <td>{student.admissionNo}</td>
                    <td>
                      <select
                        className="input"
                        value={marks[student.id] ?? 'PRESENT'}
                        onChange={(e) => setMarks((prev) => ({ ...prev, [student.id]: e.target.value as AttendanceStatus }))}
                      >
                        {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card">
        <h3>Attendance records for {date}</h3>
        {recordsQuery.data?.data.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Student</th><th>Status</th><th>Remarks</th></tr></thead>
              <tbody>
                {recordsQuery.data.data.map((record) => (
                  <tr key={record.id}><td>{record.studentName}</td><td>{record.status}</td><td>{record.remarks || '-'}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState title="No attendance found" detail="Mark attendance for the selected date." />}
      </div>

      <div className="card stack-md">
        <h3>Attendance summary</h3>
        <div className="filters-row">
          <input className="input" placeholder="Student ID" value={summaryRange.studentId} onChange={(e) => setSummaryRange((prev) => ({ ...prev, studentId: e.target.value }))} />
          <input className="input" type="date" value={summaryRange.from} onChange={(e) => setSummaryRange((prev) => ({ ...prev, from: e.target.value }))} />
          <input className="input" type="date" value={summaryRange.to} onChange={(e) => setSummaryRange((prev) => ({ ...prev, to: e.target.value }))} />
        </div>
        {summaryQuery.data ? (
          <dl className="meta-grid">
            <dt>Student</dt><dd>{summaryQuery.data.data.studentName}</dd>
            <dt>Present</dt><dd>{summaryQuery.data.data.presentCount}</dd>
            <dt>Absent</dt><dd>{summaryQuery.data.data.absentCount}</dd>
            <dt>Late</dt><dd>{summaryQuery.data.data.lateCount}</dd>
            <dt>Leave</dt><dd>{summaryQuery.data.data.leaveCount}</dd>
            <dt>Total marked</dt><dd>{summaryQuery.data.data.totalMarked}</dd>
          </dl>
        ) : <p className="muted">Enter student ID and date range to load summary.</p>}
      </div>
    </div>
  );
}
