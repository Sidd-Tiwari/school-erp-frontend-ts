import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="center-screen">
      <div className="card stack-md">
        <h1>Page not found</h1>
        <p className="muted">The requested route does not exist.</p>
        <Link className="btn primary" to="/dashboard">Go to dashboard</Link>
      </div>
    </div>
  );
}
