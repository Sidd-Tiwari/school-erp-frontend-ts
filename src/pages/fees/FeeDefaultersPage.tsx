import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { PageHeader } from '../../components/common/PageHeader';
import { feeApi } from '../../services/fees';

export function FeeDefaultersPage() {
  const [params, setParams] = useState({ feeMonth: '', className: '', academicYear: '' });
  const query = useQuery({
    queryKey: ['fee-defaulters', params],
    queryFn: () => feeApi.getDefaulters(params),
    enabled: Boolean(params.feeMonth && params.className && params.academicYear)
  });

  return (
    <div className="stack-lg">
      <PageHeader title="Fee defaulters" subtitle="Matches /api/fees/defaulters with required query parameters." />
      <div className="card filters-row">
        <input className="input" placeholder="Fee month" value={params.feeMonth} onChange={(e) => setParams((prev) => ({ ...prev, feeMonth: e.target.value }))} />
        <input className="input" placeholder="Class" value={params.className} onChange={(e) => setParams((prev) => ({ ...prev, className: e.target.value }))} />
        <input className="input" placeholder="Academic year" value={params.academicYear} onChange={(e) => setParams((prev) => ({ ...prev, academicYear: e.target.value }))} />
      </div>
      <div className="card">
        {query.isLoading ? <LoadingScreen label="Loading defaulters..." /> : null}
        {query.isError ? <ErrorState detail={(query.error as Error).message} /> : null}
        {!query.isLoading && !query.isError && query.data?.data.length === 0 ? <EmptyState title="No defaulters found" detail="Enter month, class, and academic year to search." /> : null}
        {query.data?.data.length ? <div className="table-wrap"><table className="table"><thead><tr><th>Student</th><th>Month</th><th>Expected</th><th>Paid</th><th>Pending</th></tr></thead><tbody>{query.data.data.map((row) => <tr key={`${row.studentId}-${row.feeMonth}`}><td>{row.studentName}</td><td>{row.feeMonth}</td><td>{row.expectedAmount}</td><td>{row.paidAmount}</td><td>{row.pendingAmount}</td></tr>)}</tbody></table></div> : null}
      </div>
    </div>
  );
}
