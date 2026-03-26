import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useFieldArray, useForm } from 'react-hook-form';
import { useState } from 'react';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { FormField } from '../../components/common/FormField';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { PageHeader } from '../../components/common/PageHeader';
import { useAuth } from '../../features/auth/AuthContext';
import { examApi } from '../../services/exams';
import type { ExamDto, ExamResultDto } from '../../types/exam';

const examDefaults: ExamDto = {
  examName: '',
  className: '',
  academicYear: '',
  startDate: '',
  endDate: '',
  schedules: [{ subjectName: '', examDate: '', startTime: '', endTime: '', maxMarks: 100 }]
};

const resultDefaults: ExamResultDto = {
  studentId: 0,
  subjectName: '',
  maxMarks: 100,
  obtainedMarks: 0
};

export function ExamsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState({ className: '', academicYear: '', examId: '', studentId: '' });
  const examForm = useForm<ExamDto>({ defaultValues: examDefaults });
  const schedules = useFieldArray({ control: examForm.control, name: 'schedules' });
  const resultForm = useForm<ExamResultDto>({ defaultValues: resultDefaults });

  const examsQuery = useQuery({
    queryKey: ['exams', search.className, search.academicYear],
    queryFn: () => examApi.list(search.className, search.academicYear),
    enabled: Boolean(search.className && search.academicYear)
  });

  const marksheetQuery = useQuery({
    queryKey: ['marksheet', search.examId, search.studentId],
    queryFn: () => examApi.getMarksheet(Number(search.examId), Number(search.studentId)),
    enabled: Boolean(search.examId && search.studentId)
  });

  const createMutation = useMutation({
    mutationFn: (payload: ExamDto) => examApi.create(payload),
    onSuccess: () => {
      examForm.reset(examDefaults);
      queryClient.invalidateQueries({ queryKey: ['exams'] });
    }
  });

  const resultMutation = useMutation({
    mutationFn: (payload: ExamResultDto) => examApi.recordResult(Number(search.examId), Number(payload.studentId), payload),
    onSuccess: () => {
      resultForm.reset(resultDefaults);
      queryClient.invalidateQueries({ queryKey: ['marksheet'] });
    }
  });

  return (
    <div className="stack-lg">
      <PageHeader title="Exams" subtitle="Create exams, record results, and fetch marksheets using backend endpoints." />

      {(user?.role === 'ADMIN' || user?.role === 'FACULTY') && (
        <form className="card form-grid" onSubmit={examForm.handleSubmit((values) => createMutation.mutate(values))}>
          <h3>Create exam</h3>
          <FormField label="Exam name" name="examName" registration={examForm.register('examName', { required: 'Required' })} error={examForm.formState.errors.examName?.message} />
          <FormField label="Class" name="className" registration={examForm.register('className', { required: 'Required' })} error={examForm.formState.errors.className?.message} />
          <FormField label="Academic year" name="academicYear" registration={examForm.register('academicYear', { required: 'Required' })} error={examForm.formState.errors.academicYear?.message} />
          <FormField label="Start date" name="startDate" type="date" registration={examForm.register('startDate', { required: 'Required' })} error={examForm.formState.errors.startDate?.message} />
          <FormField label="End date" name="endDate" type="date" registration={examForm.register('endDate', { required: 'Required' })} error={examForm.formState.errors.endDate?.message} />
          <div className="grid-span-full stack-md">
            <div className="page-header-row compact"><h4>Schedules</h4><Button type="button" variant="secondary" onClick={() => schedules.append({ subjectName: '', examDate: '', startTime: '', endTime: '', maxMarks: 100 })}>Add row</Button></div>
            {schedules.fields.map((field, index) => (
              <div className="inline-grid" key={field.id}>
                <FormField label="Subject" name={`schedules.${index}.subjectName`} registration={examForm.register(`schedules.${index}.subjectName`, { required: 'Required' })} error={examForm.formState.errors.schedules?.[index]?.subjectName?.message} />
                <FormField label="Exam date" name={`schedules.${index}.examDate`} type="date" registration={examForm.register(`schedules.${index}.examDate`, { required: 'Required' })} error={examForm.formState.errors.schedules?.[index]?.examDate?.message} />
                <FormField label="Start time" name={`schedules.${index}.startTime`} type="time" registration={examForm.register(`schedules.${index}.startTime`, { required: 'Required' })} error={examForm.formState.errors.schedules?.[index]?.startTime?.message} />
                <FormField label="End time" name={`schedules.${index}.endTime`} type="time" registration={examForm.register(`schedules.${index}.endTime`, { required: 'Required' })} error={examForm.formState.errors.schedules?.[index]?.endTime?.message} />
                <FormField label="Max marks" name={`schedules.${index}.maxMarks`} type="number" registration={examForm.register(`schedules.${index}.maxMarks`, { valueAsNumber: true })} error={examForm.formState.errors.schedules?.[index]?.maxMarks?.message} />
                <Button type="button" variant="danger" onClick={() => schedules.remove(index)}>Remove</Button>
              </div>
            ))}
          </div>
          <div className="form-actions"><Button type="submit" loading={createMutation.isPending}>Create exam</Button></div>
        </form>
      )}

      <div className="card filters-row">
        <input className="input" placeholder="Class" value={search.className} onChange={(e) => setSearch((prev) => ({ ...prev, className: e.target.value }))} />
        <input className="input" placeholder="Academic year" value={search.academicYear} onChange={(e) => setSearch((prev) => ({ ...prev, academicYear: e.target.value }))} />
        <input className="input" placeholder="Exam ID" value={search.examId} onChange={(e) => setSearch((prev) => ({ ...prev, examId: e.target.value }))} />
        <input className="input" placeholder="Student ID" value={search.studentId} onChange={(e) => setSearch((prev) => ({ ...prev, studentId: e.target.value }))} />
      </div>

      <div className="card">
        {examsQuery.isLoading ? <LoadingScreen label="Loading exams..." /> : null}
        {examsQuery.isError ? <ErrorState detail={(examsQuery.error as Error).message} /> : null}
        {examsQuery.data?.data.length ? <div className="table-wrap"><table className="table"><thead><tr><th>Exam</th><th>Class</th><th>Year</th><th>Dates</th></tr></thead><tbody>{examsQuery.data.data.map((exam) => <tr key={exam.id}><td>{exam.examName}</td><td>{exam.className}</td><td>{exam.academicYear}</td><td>{exam.startDate} → {exam.endDate}</td></tr>)}</tbody></table></div> : <EmptyState title="No exams found" detail="Search by class and academic year to fetch exams." />}
      </div>

      {(user?.role === 'ADMIN' || user?.role === 'FACULTY') && (
        <form className="card form-grid" onSubmit={resultForm.handleSubmit((values) => resultMutation.mutate({ ...values, studentId: Number(values.studentId), maxMarks: Number(values.maxMarks), obtainedMarks: Number(values.obtainedMarks) }))}>
          <h3>Record result</h3>
          <FormField label="Student ID" name="studentId" type="number" registration={resultForm.register('studentId', { valueAsNumber: true, required: 'Required' })} error={resultForm.formState.errors.studentId?.message} />
          <FormField label="Subject" name="subjectName" registration={resultForm.register('subjectName', { required: 'Required' })} error={resultForm.formState.errors.subjectName?.message} />
          <FormField label="Max marks" name="maxMarks" type="number" registration={resultForm.register('maxMarks', { valueAsNumber: true, required: 'Required' })} error={resultForm.formState.errors.maxMarks?.message} />
          <FormField label="Obtained marks" name="obtainedMarks" type="number" registration={resultForm.register('obtainedMarks', { valueAsNumber: true, required: 'Required' })} error={resultForm.formState.errors.obtainedMarks?.message} />
          <div className="form-actions"><Button type="submit" loading={resultMutation.isPending} disabled={!search.examId}>Save result</Button></div>
        </form>
      )}

      <div className="card">
        <h3>Marksheet</h3>
        {marksheetQuery.isLoading ? <LoadingScreen label="Loading marksheet..." /> : null}
        {marksheetQuery.isError ? <ErrorState detail={(marksheetQuery.error as Error).message} /> : null}
        {marksheetQuery.data ? (
          <div className="stack-md">
            <div><strong>{marksheetQuery.data.data.studentName}</strong> · {marksheetQuery.data.data.examName}</div>
            <div className="table-wrap"><table className="table"><thead><tr><th>Subject</th><th>Max</th><th>Obtained</th><th>%</th></tr></thead><tbody>{marksheetQuery.data.data.results.map((result, idx) => <tr key={`${result.subjectName}-${idx}`}><td>{result.subjectName}</td><td>{result.maxMarks}</td><td>{result.obtainedMarks}</td><td>{result.percentage}</td></tr>)}</tbody></table></div>
            <div className="meta-grid"><dt>Total</dt><dd>{marksheetQuery.data.data.totalMarks}</dd><dt>Obtained</dt><dd>{marksheetQuery.data.data.obtainedMarks}</dd><dt>Percentage</dt><dd>{marksheetQuery.data.data.percentage}</dd></div>
          </div>
        ) : <p className="muted">Provide exam ID and student ID to fetch marksheet.</p>}
      </div>
    </div>
  );
}
