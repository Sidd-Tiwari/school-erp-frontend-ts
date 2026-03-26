import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { FormField } from '../../components/common/FormField';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { PageHeader } from '../../components/common/PageHeader';
import { useAuth } from '../../features/auth/AuthContext';
import { timetableApi } from '../../services/timetable';
import type { TimetableEntryDto } from '../../types/timetable';

const defaults: TimetableEntryDto = {
  className: '',
  section: '',
  dayOfWeek: 'MONDAY',
  subjectName: '',
  facultyName: '',
  startTime: '',
  endTime: ''
};

export function TimetablePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const form = useForm<TimetableEntryDto>({ defaultValues: defaults });
  const className = form.watch('className');
  const section = form.watch('section');
  const dayOfWeek = form.watch('dayOfWeek');

  const query = useQuery({
    queryKey: ['timetable', className, section, dayOfWeek],
    queryFn: () => timetableApi.list(className, section, dayOfWeek),
    enabled: Boolean(className && section)
  });

  const mutation = useMutation({
    mutationFn: (payload: TimetableEntryDto) => timetableApi.save(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timetable'] });
      form.reset(defaults);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => timetableApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['timetable'] })
  });

  return (
    <div className="stack-lg">
      <PageHeader title="Timetable" subtitle="Admin and faculty can save timetable entries; students can read them." />
      {(user?.role === 'ADMIN' || user?.role === 'FACULTY') && (
        <form className="card form-grid" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
          <FormField label="Class" name="className" registration={form.register('className', { required: 'Required' })} error={form.formState.errors.className?.message} />
          <FormField label="Section" name="section" registration={form.register('section', { required: 'Required' })} error={form.formState.errors.section?.message} />
          <label className="field"><span className="field-label">Day</span><select className="input" {...form.register('dayOfWeek')}><option>MONDAY</option><option>TUESDAY</option><option>WEDNESDAY</option><option>THURSDAY</option><option>FRIDAY</option><option>SATURDAY</option></select></label>
          <FormField label="Subject" name="subjectName" registration={form.register('subjectName', { required: 'Required' })} error={form.formState.errors.subjectName?.message} />
          <FormField label="Faculty name" name="facultyName" registration={form.register('facultyName', { required: 'Required' })} error={form.formState.errors.facultyName?.message} />
          <FormField label="Start time" name="startTime" type="time" registration={form.register('startTime', { required: 'Required' })} error={form.formState.errors.startTime?.message} />
          <FormField label="End time" name="endTime" type="time" registration={form.register('endTime', { required: 'Required' })} error={form.formState.errors.endTime?.message} />
          <div className="form-actions"><Button type="submit" loading={mutation.isPending}>Save timetable entry</Button></div>
        </form>
      )}

      <div className="card">
        {query.isLoading ? <LoadingScreen label="Loading timetable..." /> : null}
        {query.isError ? <ErrorState detail={(query.error as Error).message} /> : null}
        {query.data?.data.length ? <div className="table-wrap"><table className="table"><thead><tr><th>Day</th><th>Subject</th><th>Faculty</th><th>Time</th><th /></tr></thead><tbody>{query.data.data.map((entry) => <tr key={entry.id}><td>{entry.dayOfWeek}</td><td>{entry.subjectName}</td><td>{entry.facultyName}</td><td>{entry.startTime} - {entry.endTime}</td><td>{user?.role === 'ADMIN' ? <Button type="button" variant="danger" loading={deleteMutation.isPending && deleteMutation.variables === entry.id} onClick={() => deleteMutation.mutate(entry.id!)}>Delete</Button> : null}</td></tr>)}</tbody></table></div> : <EmptyState title="No timetable entries" detail="Enter class and section to fetch timetable." />}
      </div>
    </div>
  );
}
