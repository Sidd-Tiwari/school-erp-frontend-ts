import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { FormField } from '../../components/common/FormField';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { PageHeader } from '../../components/common/PageHeader';
import { useAuth } from '../../features/auth/AuthContext';
import { feeApi } from '../../services/fees';
import type { FeePaymentRequest } from '../../types/fee';

const defaults: FeePaymentRequest = {
  studentId: 0,
  feeMonth: '',
  amount: 0,
  paymentDate: new Date().toISOString().slice(0, 10),
  paymentMode: '',
  transactionReference: '',
  remarks: ''
};

export function FeePaymentsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const form = useForm<FeePaymentRequest>({ defaultValues: defaults });
  const [lookupStudentId, setLookupStudentId] = useState(user?.role === 'STUDENT' ? String(user.id) : '');
  const studentId = user?.role === 'STUDENT' ? user.id : Number(lookupStudentId) || 0;

  const paymentsQuery = useQuery({
    queryKey: ['fee-payments', studentId],
    queryFn: () => feeApi.getPaymentsByStudent(studentId),
    enabled: studentId > 0
  });

  const mutation = useMutation({
    mutationFn: (payload: FeePaymentRequest) => feeApi.recordPayment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fee-payments'] });
      form.reset(defaults);
      if (user?.role !== 'STUDENT') {
        setLookupStudentId(String(form.getValues('studentId')));
      }
    }
  });

  if (paymentsQuery.isLoading && studentId > 0) return <LoadingScreen label="Loading fee payments..." />;
  if (paymentsQuery.isError) return <ErrorState detail={(paymentsQuery.error as Error).message} />;

  return (
    <div className="stack-lg">
      <PageHeader title="Fee payments" subtitle="Students can view their payments; admin and faculty can record them." />

      {(user?.role === 'ADMIN' || user?.role === 'FACULTY') && (
        <form className="card form-grid" onSubmit={form.handleSubmit((values) => mutation.mutate({ ...values, amount: Number(values.amount), studentId: Number(values.studentId) }))}>
          <FormField label="Student ID" name="studentId" type="number" registration={form.register('studentId', { valueAsNumber: true, required: 'Required' })} error={form.formState.errors.studentId?.message} />
          <FormField label="Fee month" name="feeMonth" registration={form.register('feeMonth', { required: 'Required' })} error={form.formState.errors.feeMonth?.message} />
          <FormField label="Amount" name="amount" type="number" registration={form.register('amount', { valueAsNumber: true, required: 'Required' })} error={form.formState.errors.amount?.message} />
          <FormField label="Payment date" name="paymentDate" type="date" registration={form.register('paymentDate', { required: 'Required' })} error={form.formState.errors.paymentDate?.message} />
          <FormField label="Payment mode" name="paymentMode" registration={form.register('paymentMode', { required: 'Required' })} error={form.formState.errors.paymentMode?.message} />
          <FormField label="Transaction reference" name="transactionReference" registration={form.register('transactionReference', { required: 'Required' })} error={form.formState.errors.transactionReference?.message} />
          <FormField label="Remarks" name="remarks" registration={form.register('remarks')} />
          <div className="form-actions"><Button type="submit" loading={mutation.isPending}>Record payment</Button></div>
        </form>
      )}

      {user?.role !== 'STUDENT' && (
        <div className="card filters-row">
          <input className="input" type="number" placeholder="Enter student ID to fetch ledger" value={lookupStudentId} onChange={(e) => setLookupStudentId(e.target.value)} />
        </div>
      )}

      <div className="card">
        {paymentsQuery.data?.data.length ? (
          <div className="table-wrap"><table className="table"><thead><tr><th>Month</th><th>Amount</th><th>Status</th><th>Date</th><th>Receipt</th></tr></thead><tbody>{paymentsQuery.data.data.map((payment) => <tr key={payment.id}><td>{payment.feeMonth}</td><td>{payment.amount}</td><td>{payment.status}</td><td>{payment.paymentDate}</td><td>{payment.receiptNo || '-'}</td></tr>)}</tbody></table></div>
        ) : <EmptyState title="No payment records" detail="Record a payment or fetch a student ledger." />}
      </div>
    </div>
  );
}
