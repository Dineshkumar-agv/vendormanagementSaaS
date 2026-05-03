import { apiClient } from './client';
import { ApiResponse, OutstandingPayment, Payment, PaymentMode } from '../types/api';

export async function addPayment(orderId: string, amountPaid: number, paymentMode: PaymentMode) {
  const response = await apiClient.post<ApiResponse<Payment>>(`/payments/${orderId}`, {
    amountPaid,
    paymentMode,
  });
  return response.data.data;
}

export async function getOutstandingPayments() {
  const response = await apiClient.get<ApiResponse<OutstandingPayment[]>>('/payments/outstanding/all');
  return response.data.data;
}

export async function getPaymentHistory(orderId: string) {
  const response = await apiClient.get<ApiResponse<Payment[]>>(`/payments/${orderId}/history`);
  return response.data.data;
}
