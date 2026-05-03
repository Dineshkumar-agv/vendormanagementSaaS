import { apiClient } from './client';
import { ApiResponse, Customer } from '../types/api';

export type CreateCustomerPayload = {
  name: string;
  mobile: string;
  address: string;
};

export async function getCustomers() {
  const response = await apiClient.get<ApiResponse<Customer[]>>('/customers');
  return response.data.data;
}

export async function createCustomer(payload: CreateCustomerPayload) {
  const response = await apiClient.post<ApiResponse<Customer>>('/customers', payload);
  return response.data.data;
}
