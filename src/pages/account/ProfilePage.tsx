import { useQuery } from '@tanstack/react-query';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { PageHeader } from '../../components/common/PageHeader';
import { authApi } from '../../features/auth/auth.api';

export function ProfilePage() {
  const query = useQuery({ queryKey: ['me'], queryFn: () => authApi.me() });

  if (query.isLoading) return <LoadingScreen label="Loading profile..." />;
  if (query.isError) return <ErrorState detail={(query.error as Error).message} />;

  return (
    <div className="stack-lg">
      <PageHeader title="My profile" subtitle="Fetched from /api/auth/me" />
      <div className="card">
        <dl className="meta-grid">
          <dt>ID</dt><dd>{query.data?.data.id}</dd>
          <dt>Name</dt><dd>{query.data?.data.fullName}</dd>
          <dt>Email</dt><dd>{query.data?.data.email}</dd>
          <dt>Role</dt><dd>{query.data?.data.role}</dd>
        </dl>
      </div>
    </div>
  );
}
