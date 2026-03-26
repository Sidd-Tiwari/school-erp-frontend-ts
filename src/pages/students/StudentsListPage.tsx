import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { PageHeader } from '../../components/common/PageHeader';
import { Pagination } from '../../components/common/Pagination';
import { useAuth } from '../../features/auth/AuthContext';
import { studentApi } from '../../services/students';

export function StudentsListPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [filters, setFilters] = useState({ keyword: '', className: '', section: '', page: 0 });

  const listQuery = useQuery({
    queryKey: ['students', filters],
    queryFn: () => studentApi.list({ ...filters, size: 10, sortBy: 'createdAt', sortDir: 'desc' })
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => studentApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    }
  });

  const rows = useMemo(() => listQuery.data?.data.content ?? [], [listQuery.data]);

  if (listQuery.isLoading) return <LoadingScreen label="Loading students..." />;
  if (listQuery.isError) return <ErrorState detail={(listQuery.error as Error).message} />;

  return (
    <div className="stack-lg">
      <PageHeader title="Students" subtitle="Search, review, edit, and remove students from the backend.">
        {(user?.role === 'ADMIN' || user?.role === 'FACULTY') && (
          <Link className="btn primary" to="/students/new">New student</Link>
        )}
      </PageHeader>

      <div className="card">
        <div className="filters-row">
          <input
            className="input"
            placeholder="Search by name, email, or admission number"
            value={filters.keyword}
            onChange={(e) => setFilters((prev) => ({ ...prev, keyword: e.target.value, page: 0 }))}
          />
          <input
            className="input"
            placeholder="Class"
            value={filters.className}
            onChange={(e) => setFilters((prev) => ({ ...prev, className: e.target.value, page: 0 }))}
          />
          <input
            className="input"
            placeholder="Section"
            value={filters.section}
            onChange={(e) => setFilters((prev) => ({ ...prev, section: e.target.value, page: 0 }))}
          />
        </div>
      </div>

      <div className="card">
        {rows.length === 0 ? (
          <EmptyState title="No students found" detail="Adjust filters or create the first student record." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Admission</th>
                  <th>Class</th>
                  <th>Email</th>
                  <th>Guardian</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((student) => (
                  <tr key={student.id}>
                    <td>{student.fullName}</td>
                    <td>{student.admissionNo}</td>
                    <td>{student.className}-{student.section}</td>
                    <td>{student.email}</td>
                    <td>{student.guardian.guardianName}</td>
                    <td className="table-actions">
                      <Link className="btn secondary" to={`/students/${student.id}/edit`}>Edit</Link>
                      {user?.role === 'ADMIN' ? (
                        <Button
                          type="button"
                          variant="danger"
                          loading={deleteMutation.isPending && deleteMutation.variables === student.id}
                          onClick={() => {
                            if (window.confirm(`Delete ${student.fullName}?`)) {
                              deleteMutation.mutate(student.id);
                            }
                          }}
                        >
                          Delete
                        </Button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={listQuery.data?.data.page ?? 0}
          totalPages={listQuery.data?.data.totalPages ?? 0}
          onChange={(page) => setFilters((prev) => ({ ...prev, page }))}
        />
      </div>
    </div>
  );
}
