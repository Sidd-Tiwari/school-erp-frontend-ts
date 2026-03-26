export interface FeeStructureDto {
  id?: number | null;
  className: string;
  academicYear: string;
  tuitionFee: number;
  transportFee: number;
  examFee: number;
  miscFee: number;
  totalFee: number;
}

export interface FeePaymentRequest {
  studentId: number;
  feeMonth: string;
  amount: number;
  paymentDate: string;
  paymentMode: string;
  transactionReference: string;
  remarks?: string;
}

export interface FeePaymentDto {
  id: number;
  studentId: number;
  studentName: string;
  admissionNo: string;
  feeMonth: string;
  amount: number;
  status: string;
  paymentDate: string;
  paymentMode: string;
  transactionReference: string;
  receiptNo?: string | null;
  remarks?: string | null;
}

export interface FeeDefaulterDto {
  studentId: number;
  studentName: string;
  admissionNo: string;
  className: string;
  feeMonth: string;
  expectedAmount: number;
  paidAmount: number;
  pendingAmount: number;
}
