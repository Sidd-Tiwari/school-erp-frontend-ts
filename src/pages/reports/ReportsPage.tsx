import { useQueries } from '@tanstack/react-query';
import { useState } from 'react';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { PageHeader } from '../../components/common/PageHeader';
import { reportApi } from '../../services/reports';

export function ReportsPage() {
  const [dailyDate, setDailyDate] = useState(new Date().toISOString().slice(0, 10));
  const [feeMonth, setFeeMonth] = useState('2026-03');
  const [examId, setExamId] = useState('1');

  const results = useQueries({
    queries: [
      { queryKey: ['report', 'strength'], queryFn: () => reportApi.getStudentStrength() },
      { queryKey: ['report', 'daily-attendance', dailyDate], queryFn: () => reportApi.getDailyAttendance(dailyDate) },
      { queryKey: ['report', 'monthly-collection', feeMonth], queryFn: () => reportApi.getMonthlyCollection(feeMonth) },
      { queryKey: ['report', 'exam-performance', examId], queryFn: () => reportApi.getExamPerformance(Number(examId)), enabled: Boolean(examId) }
    ]
  });

  if (results.some((item) => item.isLoading)) return <LoadingScreen label="Loading reports..." />;
  const failed = results.find((item) => item.isError);
  if (failed) return <ErrorState detail={(failed.error as Error).message} />;

  const [strength, attendance, fees, exams] = results.map((item) => item.data?.data);

  return (
    <div className="stack-lg">
      <PageHeader title="Reports" subtitle="Admin-only dashboard for the reporting APIs." />
      <div className="card-grid two-col">
        <div className="card">
          <h3>Student strength</h3>
          <div className="metric">{strength?.totalStudents ?? 0}</div>
          <ul className="list compact">{strength?.classStrength.map((row) => <li key={row.classSection}>{row.classSection}: {row.count}</li>)}</ul>
        </div>
        <div className="card">
          <h3>Daily attendance</h3>
          <input className="input" type="date" value={dailyDate} onChange={(e) => setDailyDate(e.target.value)} />
          <div className="metric">{attendance?.totalRecords ?? 0}</div>
          <pre className="code-block">{JSON.stringify(attendance?.byStatus ?? {}, null, 2)}</pre>
        </div>
        <div className="card">
          <h3>Monthly fee collection</h3>
          <input className="input" value={feeMonth} onChange={(e) => setFeeMonth(e.target.value)} placeholder="YYYY-MM" />
          <div className="metric">{fees?.totalCollection ?? 0}</div>
          <p className="muted">Transactions: {fees?.transactionCount ?? 0}</p>
        </div>
        <div className="card">
          <h3>Exam performance</h3>
          <input className="input" value={examId} onChange={(e) => setExamId(e.target.value)} placeholder="Exam ID" />
          <div className="metric">{exams?.averagePercentage ?? 0}%</div>
          <p className="muted">Top performer: {exams?.topPerformer || '-'}</p>
        </div>
      </div>
    </div>
  );
}
