import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Button } from '../../components/common/Button';
import { ErrorState } from '../../components/common/ErrorState';
import { FormField } from '../../components/common/FormField';
import { PageHeader } from '../../components/common/PageHeader';
import { changePasswordSchema, type ChangePasswordSchema } from '../../features/auth/auth.schemas';
import { authApi } from '../../features/auth/auth.api';

export function ChangePasswordPage() {
  const form = useForm<ChangePasswordSchema>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '' }
  });

  const mutation = useMutation({ mutationFn: (payload: ChangePasswordSchema) => authApi.changePassword(payload) });

  return (
    <div className="stack-lg">
      <PageHeader title="Change password" subtitle="Validated on both frontend and backend." />
      <form className="card form-grid" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
        <FormField label="Current password" name="currentPassword" type="password" registration={form.register('currentPassword')} error={form.formState.errors.currentPassword?.message} />
        <FormField label="New password" name="newPassword" type="password" registration={form.register('newPassword')} error={form.formState.errors.newPassword?.message} />
        {mutation.isError ? <ErrorState detail={(mutation.error as Error).message} /> : null}
        {mutation.isSuccess ? <div className="alert alert-success">Password changed successfully.</div> : null}
        <div className="form-actions"><Button type="submit" loading={mutation.isPending}>Update password</Button></div>
      </form>
    </div>
  );
}
