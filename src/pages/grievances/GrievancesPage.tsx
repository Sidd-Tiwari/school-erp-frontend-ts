import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { FormField } from '../../components/common/FormField';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { PageHeader } from '../../components/common/PageHeader';
import { useAuth } from '../../features/auth/AuthContext';
import { grievanceApi } from '../../services/grievances';
import type { GrievanceDto } from '../../types/grievance';

const defaults: GrievanceDto = {
  subjectLine: '',
  descriptionText: ''
};

export function GrievancesPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const form = useForm<GrievanceDto>({ defaultValues: defaults });
  const isAdmin = user?.role === 'ADMIN';

  const query = useQuery({
    queryKey: ['grievances', isAdmin],
    queryFn: () => (isAdmin ? grievanceApi.listAll() : grievanceApi.listMine())
  });

  const createMutation = useMutation({
    mutationFn: (payload: GrievanceDto) => grievanceApi.create(payload),
    onSuccess: () => {
      form.reset(defaults);
      queryClient.invalidateQueries({ queryKey: ['grievances'] });
    }
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => grievanceApi.updateStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['grievances'] })
  });

  return (
    <div className="stack-lg">
      <PageHeader title="Grievances" subtitle={isAdmin ? 'Admin can view all grievances and update status.' : 'Create and track your own grievances.'} />
      <form className="card form-grid" onSubmit={form.handleSubmit((values) => createMutation.mutate(values))}>
        <FormField label="Subject" name="subjectLine" registration={form.register('subjectLine', { required: 'Required' })} error={form.formState.errors.subjectLine?.message} />
        <FormField label="Description" name="descriptionText" as="textarea" rows={4} registration={form.register('descriptionText', { required: 'Required' })} error={form.formState.errors.descriptionText?.message} />
        <div className="form-actions"><Button type="submit" loading={createMutation.isPending}>Raise grievance</Button></div>
      </form>

      <div className="card">
        {query.isLoading ? <LoadingScreen label="Loading grievances..." /> : null}
        {query.isError ? <ErrorState detail={(query.error as Error).message} /> : null}
        {query.data?.data.length ? <div className="table-wrap"><table className="table"><thead><tr><th>Subject</th><th>Status</th><th>Raised by</th><th /></tr></thead><tbody>{query.data.data.map((item) => <tr key={item.id}><td>{item.subjectLine}</td><td>{item.status || 'OPEN'}</td><td>{item.raisedByName || '-'}</td><td>{(user?.role === 'ADMIN' || user?.role === 'FACULTY') ? <div className="table-actions"><Button type="button" variant="secondary" loading={statusMutation.isPending && statusMutation.variables?.id === item.id} onClick={() => statusMutation.mutate({ id: item.id!, status: 'IN_PROGRESS' })}>In progress</Button><Button type="button" loading={statusMutation.isPending && statusMutation.variables?.id === item.id} onClick={() => statusMutation.mutate({ id: item.id!, status: 'RESOLVED' })}>Resolve</Button></div> : null}</td></tr>)}</tbody></table></div> : <EmptyState title="No grievances" detail="Raise one from the form above." />}
      </div>
    </div>
  );
}
