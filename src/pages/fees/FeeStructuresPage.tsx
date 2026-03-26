import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { FormField } from '../../components/common/FormField';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { PageHeader } from '../../components/common/PageHeader';
import { feeApi } from '../../services/fees';
import type { FeeStructureDto } from '../../types/fee';
import { useAuth } from '../../features/auth/AuthContext';

const defaults: FeeStructureDto = {
  className: '',
  academicYear: '',
  tuitionFee: 0,
  transportFee: 0,
  examFee: 0,
  miscFee: 0,
  totalFee: 0
};

export function FeeStructuresPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const listQuery = useQuery({ queryKey: ['fee-structures'], queryFn: () => feeApi.getStructures() });
  const form = useForm<FeeStructureDto>({ defaultValues: defaults });

  const mutation = useMutation({
    mutationFn: (payload: FeeStructureDto) => feeApi.upsertStructure(payload),
    onSuccess: () => {
      form.reset(defaults);
      queryClient.invalidateQueries({ queryKey: ['fee-structures'] });
    }
  });

  if (listQuery.isLoading) return <LoadingScreen label="Loading fee structures..." />;
  if (listQuery.isError) return <ErrorState detail={(listQuery.error as Error).message} />;

  return (
    <div className="stack-lg">
      <PageHeader title="Fee structures" subtitle="This page matches /api/fees/structures exactly." />
      {user?.role === 'ADMIN' && (
        <form className="card form-grid" onSubmit={form.handleSubmit((values) => mutation.mutate({ ...values, totalFee: Number(values.tuitionFee) + Number(values.transportFee) + Number(values.examFee) + Number(values.miscFee) }))}>
          <FormField label="Class" name="className" registration={form.register('className', { required: 'Required' })} error={form.formState.errors.className?.message} />
          <FormField label="Academic year" name="academicYear" registration={form.register('academicYear', { required: 'Required' })} error={form.formState.errors.academicYear?.message} />
          <FormField label="Tuition fee" name="tuitionFee" type="number" registration={form.register('tuitionFee', { valueAsNumber: true })} />
          <FormField label="Transport fee" name="transportFee" type="number" registration={form.register('transportFee', { valueAsNumber: true })} />
          <FormField label="Exam fee" name="examFee" type="number" registration={form.register('examFee', { valueAsNumber: true })} />
          <FormField label="Misc fee" name="miscFee" type="number" registration={form.register('miscFee', { valueAsNumber: true })} />
          <div className="form-actions"><Button type="submit" loading={mutation.isPending}>Save structure</Button></div>
        </form>
      )}

      <div className="card">
        {listQuery.data?.data.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Class</th><th>Year</th><th>Total</th></tr></thead>
              <tbody>{listQuery.data.data.map((row) => <tr key={`${row.className}-${row.academicYear}`}><td>{row.className}</td><td>{row.academicYear}</td><td>{row.totalFee}</td></tr>)}</tbody>
            </table>
          </div>
        ) : <EmptyState title="No structures found" detail="Add a fee structure from the admin panel." />}
      </div>
    </div>
  );
}
