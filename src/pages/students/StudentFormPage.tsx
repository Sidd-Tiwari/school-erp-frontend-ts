import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { ErrorState } from '../../components/common/ErrorState';
import { FormField } from '../../components/common/FormField';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { PageHeader } from '../../components/common/PageHeader';
import { ApiError } from '../../lib/error';
import { studentApi } from '../../services/students';
import type { StudentCreateRequest, StudentUpdateRequest } from '../../types/student';

interface StudentFormValues {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  admissionNo: string;
  className: string;
  section: string;
  rollNumber: number;
  dateOfBirth: string;
  gender: string;
  address: string;
  academicYear: string;
  guardianName: string;
  guardianRelationship: string;
  guardianPhone: string;
  guardianEmail: string;
  active: boolean;
}

const defaultValues: StudentFormValues = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  admissionNo: '',
  className: '',
  section: '',
  rollNumber: 1,
  dateOfBirth: '',
  gender: '',
  address: '',
  academicYear: '',
  guardianName: '',
  guardianRelationship: '',
  guardianPhone: '',
  guardianEmail: '',
  active: true
};

export function StudentFormPage() {
  const params = useParams();
  const studentId = params.id ? Number(params.id) : null;
  const isEdit = Boolean(studentId);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const form = useForm<StudentFormValues>({ defaultValues });

  const detailQuery = useQuery({
    queryKey: ['student', studentId],
    queryFn: () => studentApi.get(studentId!),
    enabled: isEdit
  });

  useEffect(() => {
    if (!detailQuery.data?.data) return;
    const dto = detailQuery.data.data;
    form.reset({
      fullName: dto.fullName,
      email: dto.email,
      phone: dto.phone || '',
      password: '',
      admissionNo: dto.admissionNo,
      className: dto.className,
      section: dto.section,
      rollNumber: dto.rollNumber,
      dateOfBirth: dto.dateOfBirth || '',
      gender: dto.gender || '',
      address: dto.address || '',
      academicYear: dto.academicYear,
      guardianName: dto.guardian.guardianName,
      guardianRelationship: dto.guardian.relationship,
      guardianPhone: dto.guardian.phone || '',
      guardianEmail: dto.guardian.email || '',
      active: true
    });
  }, [detailQuery.data, form]);

  const mutation = useMutation({
    mutationFn: async (values: StudentFormValues) => {
      if (isEdit && studentId) {
        const payload: StudentUpdateRequest = {
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
          className: values.className,
          section: values.section,
          rollNumber: Number(values.rollNumber),
          dateOfBirth: values.dateOfBirth || undefined,
          gender: values.gender || undefined,
          address: values.address || undefined,
          academicYear: values.academicYear,
          guardianName: values.guardianName,
          guardianRelationship: values.guardianRelationship,
          guardianPhone: values.guardianPhone || undefined,
          guardianEmail: values.guardianEmail || undefined,
          active: values.active
        };
        return studentApi.update(studentId, payload);
      }

      const payload: StudentCreateRequest = {
        fullName: values.fullName,
        email: values.email,
        phone: values.phone || undefined,
        password: values.password,
        admissionNo: values.admissionNo,
        className: values.className,
        section: values.section,
        rollNumber: Number(values.rollNumber),
        dateOfBirth: values.dateOfBirth || undefined,
        gender: values.gender || undefined,
        address: values.address || undefined,
        academicYear: values.academicYear,
        guardianName: values.guardianName,
        guardianRelationship: values.guardianRelationship,
        guardianPhone: values.guardianPhone || undefined,
        guardianEmail: values.guardianEmail || undefined
      };
      return studentApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      navigate('/students');
    },
    onError: (error) => {
      if (error instanceof ApiError && error.fields) {
        Object.entries(error.fields).forEach(([field, message]) => {
          form.setError(field as keyof StudentFormValues, { message });
        });
      }
    }
  });

  if (detailQuery.isLoading) return <LoadingScreen label="Loading student..." />;
  if (detailQuery.isError) return <ErrorState detail={(detailQuery.error as Error).message} />;

  return (
    <div className="stack-lg">
      <PageHeader title={isEdit ? 'Edit student' : 'New student'} subtitle="Form fields follow the backend DTO contract exactly.">
        <Link to="/students" className="btn secondary">Back</Link>
      </PageHeader>

      <form className="card form-grid" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
        <FormField label="Full name" name="fullName" registration={form.register('fullName', { required: 'Required' })} error={form.formState.errors.fullName?.message} />
        <FormField label="Email" name="email" type="email" registration={form.register('email', { required: 'Required' })} error={form.formState.errors.email?.message} />
        <FormField label="Phone" name="phone" registration={form.register('phone')} error={form.formState.errors.phone?.message} />
        {!isEdit && <FormField label="Password" name="password" type="password" registration={form.register('password', { required: 'Required', minLength: { value: 8, message: 'Min 8 chars' } })} error={form.formState.errors.password?.message} />}
        {!isEdit && <FormField label="Admission number" name="admissionNo" registration={form.register('admissionNo', { required: 'Required' })} error={form.formState.errors.admissionNo?.message} />}
        <FormField label="Class" name="className" registration={form.register('className', { required: 'Required' })} error={form.formState.errors.className?.message} />
        <FormField label="Section" name="section" registration={form.register('section', { required: 'Required' })} error={form.formState.errors.section?.message} />
        <FormField label="Roll number" name="rollNumber" type="number" registration={form.register('rollNumber', { required: 'Required', valueAsNumber: true, min: { value: 1, message: 'Must be positive' } })} error={form.formState.errors.rollNumber?.message} />
        <FormField label="Date of birth" name="dateOfBirth" type="date" registration={form.register('dateOfBirth')} error={form.formState.errors.dateOfBirth?.message} />
        <FormField label="Gender" name="gender" registration={form.register('gender')} error={form.formState.errors.gender?.message} />
        <FormField label="Academic year" name="academicYear" registration={form.register('academicYear', { required: 'Required' })} error={form.formState.errors.academicYear?.message} />
        <FormField label="Address" name="address" as="textarea" rows={3} registration={form.register('address')} error={form.formState.errors.address?.message} />
        <FormField label="Guardian name" name="guardianName" registration={form.register('guardianName', { required: 'Required' })} error={form.formState.errors.guardianName?.message} />
        <FormField label="Relationship" name="guardianRelationship" registration={form.register('guardianRelationship', { required: 'Required' })} error={form.formState.errors.guardianRelationship?.message} />
        <FormField label="Guardian phone" name="guardianPhone" registration={form.register('guardianPhone')} error={form.formState.errors.guardianPhone?.message} />
        <FormField label="Guardian email" name="guardianEmail" type="email" registration={form.register('guardianEmail')} error={form.formState.errors.guardianEmail?.message} />

        {mutation.isError ? <ErrorState detail={(mutation.error as Error).message} /> : null}
        <div className="form-actions">
          <Button type="submit" loading={mutation.isPending}>{isEdit ? 'Save changes' : 'Create student'}</Button>
        </div>
      </form>
    </div>
  );
}
