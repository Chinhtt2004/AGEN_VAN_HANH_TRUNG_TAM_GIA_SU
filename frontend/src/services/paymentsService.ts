import { Payment, CreatePaymentInput } from '../types';
import { apiClient } from './apiClient';

export const paymentsService = {
  async getAll(): Promise<Payment[]> {
    const { data } = await apiClient.get<Payment[]>('/payments');
    return data;
  },

  async getById(id: string): Promise<Payment | undefined> {
    const { data } = await apiClient.get<Payment>(`/payments/${id}`);
    return data;
  },

  async create(input: CreatePaymentInput): Promise<Payment> {
    const { data } = await apiClient.post<Payment>('/payments', input);
    return data;
  },

  async update(id: string, input: CreatePaymentInput): Promise<Payment> {
    const { data } = await apiClient.put<Payment>(`/payments/${id}`, input);
    return data;
  },

  async markPaid(id: string): Promise<Payment> {
    const { data } = await apiClient.put<Payment>(`/payments/${id}/mark-paid`);
    return data;
  },
};
