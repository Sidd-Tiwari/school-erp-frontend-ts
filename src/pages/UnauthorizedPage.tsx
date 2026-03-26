import { Link } from 'react-router-dom';

export function UnauthorizedPage() {
  return (
    <div className="center-screen">
      <div className="card stack-md">
        <h1>Access denied</h1>
        <p className="muted">Your role does not have permission to access this page.</p>
        <Link className="btn primary" to="/dashboard">Go to dashboard</Link>
      </div>
    </div>
  );
}
