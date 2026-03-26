import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../../lib/error';
import { Button } from '../../components/common/Button';
import { FormField } from '../../components/common/FormField';
import { loginSchema, type LoginSchema } from './auth.schemas';
import { useAuth } from './AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string>('');
  const redirectTo = (location.state as { from?: { pathname?: string } } | undefined)?.from?.pathname || '/dashboard';

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError('');
    try {
      await login(values);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.message);
      } else {
        setServerError('Unable to sign in right now. Please try again.');
      }
    }
  });

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div>
          <p className="eyebrow">Springdale School ERP</p>
          <h1>Sign in</h1>
          <p className="muted">Use the credentials issued by your Spring Boot backend.</p>
        </div>

        <form onSubmit={onSubmit} className="stack-lg">
          <FormField
            label="Email"
            name="email"
            type="email"
            registration={form.register('email')}
            error={form.formState.errors.email?.message}
          />

          <FormField
            label="Password"
            name="password"
            type="password"
            registration={form.register('password')}
            error={form.formState.errors.password?.message}
          />

          {serverError ? <div className="alert alert-error">{serverError}</div> : null}

          <Button type="submit" loading={form.formState.isSubmitting} fullWidth>
            Sign in
          </Button>
        </form>

        <div className="surface-subtle small">
          <strong>Backend-compatible demo credentials</strong>
          <div>Admin: admin@school.local / Admin@123</div>
          <div>Faculty: faculty1@school.local / Faculty@123</div>
          <div>Student: student1@school.local / Student@123</div>
        </div>
      </div>
    </div>
  );
}
