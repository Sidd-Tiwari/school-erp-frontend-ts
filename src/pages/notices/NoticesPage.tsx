import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { FormField } from '../../components/common/FormField';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { PageHeader } from '../../components/common/PageHeader';
import { useAuth } from '../../features/auth/AuthContext';
import { noticeApi } from '../../services/notices';
import type { NoticeDto } from '../../types/notice';

const defaults: NoticeDto = {
  noticeTitle: '',
  noticeBody: '',
  targetRole: '',
  publishedDate: new Date().toISOString().slice(0, 10),
  active: true
};

export function NoticesPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const form = useForm<NoticeDto>({ defaultValues: defaults });
  const isPublicOnly = user?.role === 'STUDENT';

  const query = useQuery({
    queryKey: ['notices', isPublicOnly],
    queryFn: () => (isPublicOnly ? noticeApi.listPublic() : noticeApi.list())
  });

  const mutation = useMutation({
    mutationFn: (payload: NoticeDto) => noticeApi.create(payload),
    onSuccess: () => {
      form.reset(defaults);
      queryClient.invalidateQueries({ queryKey: ['notices'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => noticeApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notices'] })
  });

  return (
    <div className="stack-lg">
      <PageHeader title="Notices" subtitle={isPublicOnly ? 'Students see only public notices.' : 'Admin and faculty can manage notices.'} />
      {!isPublicOnly && (
        <form className="card form-grid" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
          <FormField label="Title" name="noticeTitle" registration={form.register('noticeTitle', { required: 'Required' })} error={form.formState.errors.noticeTitle?.message} />
          <FormField label="Target role" name="targetRole" registration={form.register('targetRole')} />
          <FormField label="Published date" name="publishedDate" type="date" registration={form.register('publishedDate', { required: 'Required' })} error={form.formState.errors.publishedDate?.message} />
          <FormField label="Notice body" name="noticeBody" as="textarea" rows={4} registration={form.register('noticeBody', { required: 'Required' })} error={form.formState.errors.noticeBody?.message} />
          <div className="form-actions"><Button type="submit" loading={mutation.isPending}>Publish notice</Button></div>
        </form>
      )}

      <div className="card">
        {query.isLoading ? <LoadingScreen label="Loading notices..." /> : null}
        {query.isError ? <ErrorState detail={(query.error as Error).message} /> : null}
        {query.data?.data.length ? <div className="table-wrap"><table className="table"><thead><tr><th>Title</th><th>Target role</th><th>Published</th><th>Active</th><th /></tr></thead><tbody>{query.data.data.map((notice) => <tr key={notice.id}><td>{notice.noticeTitle}</td><td>{notice.targetRole || 'ALL'}</td><td>{notice.publishedDate}</td><td>{notice.active ? 'Yes' : 'No'}</td><td>{user?.role === 'ADMIN' ? <Button type="button" variant="danger" loading={deleteMutation.isPending && deleteMutation.variables === notice.id} onClick={() => deleteMutation.mutate(notice.id!)}>Delete</Button> : null}</td></tr>)}</tbody></table></div> : <EmptyState title="No notices found" detail="Publish a notice or wait for one to be available." />}
      </div>
    </div>
  );
}
