export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';
export type PaymentMethod = 'cash' | 'bank_transfer' | 'online_wallet' | 'check';

export interface Payment {
  id: string;
  classCode: string;
  tutorName: string;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  paidAt: string | null;
  note: string;
  createdAt: string;
}

export interface CreatePaymentInput {
  classCode: string;
  tutorName: string;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  note: string;
}
