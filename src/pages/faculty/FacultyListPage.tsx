import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm, useFieldArray } from 'react-hook-form';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { FormField } from '../../components/common/FormField';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { PageHeader } from '../../components/common/PageHeader';
import { ApiError } from '../../lib/error';
import { facultyApi } from '../../services/faculty';
import type { FacultyCreateRequest } from '../../types/faculty';
import { useAuth } from '../../features/auth/AuthContext';

interface FacultyFormValues extends FacultyCreateRequest {}

const initialValues: FacultyFormValues = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  employeeCode: '',
  department: '',
  designation: '',
  qualification: '',
  joiningDate: '',
  subjects: [{ subjectName: '', className: '' }]
};

export function FacultyListPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const listQuery = useQuery({ queryKey: ['faculty'], queryFn: () => facultyApi.list() });
  const form = useForm<FacultyFormValues>({ defaultValues: initialValues });
  const subjectFields = useFieldArray({ control: form.control, name: 'subjects' });

  const createMutation = useMutation({
    mutationFn: (payload: FacultyCreateRequest) => facultyApi.create(payload),
    onSuccess: () => {
      form.reset(initialValues);
      queryClient.invalidateQueries({ queryKey: ['faculty'] });
    },
    onError: (error) => {
      if (error instanceof ApiError && error.fields) {
        Object.entries(error.fields).forEach(([field, message]) => {
          form.setError(field as keyof FacultyFormValues, { message });
        });
      }
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => facultyApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['faculty'] })
  });

  if (listQuery.isLoading) return <LoadingScreen label="Loading faculty..." />;
  if (listQuery.isError) return <ErrorState detail={(listQuery.error as Error).message} />;

  return (
    <div className="stack-lg">
      <PageHeader title="Faculty" subtitle="Admin can onboard faculty, both admin and faculty can view directory." />

      {user?.role === 'ADMIN' && (
        <form className="card form-grid" onSubmit={form.handleSubmit((values) => createMutation.mutate(values))}>
          <h3>Create faculty</h3>
          <FormField label="Full name" name="fullName" registration={form.register('fullName', { required: 'Required' })} error={form.formState.errors.fullName?.message} />
          <FormField label="Email" name="email" type="email" registration={form.register('email', { required: 'Required' })} error={form.formState.errors.email?.message} />
          <FormField label="Phone" name="phone" registration={form.register('phone')} error={form.formState.errors.phone?.message} />
          <FormField label="Password" name="password" type="password" registration={form.register('password', { required: 'Required', minLength: { value: 8, message: 'Min 8 chars' } })} error={form.formState.errors.password?.message} />
          <FormField label="Employee code" name="employeeCode" registration={form.register('employeeCode', { required: 'Required' })} error={form.formState.errors.employeeCode?.message} />
          <FormField label="Department" name="department" registration={form.register('department', { required: 'Required' })} error={form.formState.errors.department?.message} />
          <FormField label="Designation" name="designation" registration={form.register('designation')} error={form.formState.errors.designation?.message} />
          <FormField label="Qualification" name="qualification" registration={form.register('qualification')} error={form.formState.errors.qualification?.message} />
          <FormField label="Joining date" name="joiningDate" type="date" registration={form.register('joiningDate')} error={form.formState.errors.joiningDate?.message} />

          <div className="grid-span-full stack-md">
            <div className="page-header-row compact">
              <h4>Subjects</h4>
              <Button type="button" variant="secondary" onClick={() => subjectFields.append({ subjectName: '', className: '' })}>Add subject</Button>
            </div>
            {subjectFields.fields.map((field, index) => (
              <div key={field.id} className="inline-grid">
                <FormField label="Subject" name={`subjects.${index}.subjectName`} registration={form.register(`subjects.${index}.subjectName`, { required: 'Required' })} error={form.formState.errors.subjects?.[index]?.subjectName?.message} />
                <FormField label="Class" name={`subjects.${index}.className`} registration={form.register(`subjects.${index}.className`, { required: 'Required' })} error={form.formState.errors.subjects?.[index]?.className?.message} />
                <Button type="button" variant="danger" onClick={() => subjectFields.remove(index)}>Remove</Button>
              </div>
            ))}
          </div>

          {createMutation.isError ? <ErrorState detail={(createMutation.error as Error).message} /> : null}
          <div className="form-actions"><Button type="submit" loading={createMutation.isPending}>Create faculty</Button></div>
        </form>
      )}

      <div className="card">
        {listQuery.data?.data.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Employee code</th>
                  <th>Department</th>
                  <th>Email</th>
                  <th>Subjects</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {listQuery.data.data.map((member) => (
                  <tr key={member.id}>
                    <td>{member.fullName}</td>
                    <td>{member.employeeCode}</td>
                    <td>{member.department}</td>
                    <td>{member.email}</td>
                    <td>{member.subjects.map((item) => `${item.subjectName} (${item.className})`).join(', ')}</td>
                    <td>
                      {user?.role === 'ADMIN' ? (
                        <Button type="button" variant="danger" loading={deleteMutation.isPending && deleteMutation.variables === member.id} onClick={() => deleteMutation.mutate(member.id)}>Delete</Button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No faculty found" detail="Create the first faculty member from the admin panel." />
        )}
      </div>
    </div>
  );
}
