import { PageHeader } from '../../components/common/PageHeader';
import { useAuth } from '../../features/auth/AuthContext';

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="stack-lg">
      <PageHeader
        title="Dashboard"
        subtitle="RBAC-aware home page rendered from the authenticated backend user profile"
      />

      <div className="card-grid two-col">
        <div className="card">
          <h3>Session</h3>
          <p className="muted">Current backend role and session state.</p>
          <dl className="meta-grid">
            <dt>Name</dt>
            <dd>{user?.fullName}</dd>
            <dt>Email</dt>
            <dd>{user?.email}</dd>
            <dt>Role</dt>
            <dd>{user?.role}</dd>
          </dl>
        </div>
        <div className="card">
          <h3>Compatibility summary</h3>
          <ul className="list compact">
            <li>JWT attached automatically for protected APIs</li>
            <li>Refresh token used for silent re-authentication</li>
            <li>Route access checked both in navigation and route guard</li>
            <li>Pages call the Spring Boot endpoints directly</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
