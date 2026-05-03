import { apiClient } from './client';
import { ApiResponse, DashboardInsights } from '../types/api';

export async function getDashboardInsights() {
  const response = await apiClient.get<ApiResponse<DashboardInsights>>('/dashboard');
  return response.data.data;
}
