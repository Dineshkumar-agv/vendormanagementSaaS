import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient, TOKEN_STORAGE_KEY } from './client';
import { ApiResponse, User } from '../types/api';

export type LoginPayload = {
  name: string;
  mobile: string;
  otp: string;
};

export async function requestOtp(name: string, mobile: string) {
  const response = await apiClient.post<ApiResponse<{ mobile: string; message: string; otp: string }>>(
    '/auth/request-otp',
    { name, mobile },
  );
  return response.data.data;
}

export async function login(payload: LoginPayload) {
  const response = await apiClient.post<ApiResponse<{ user: User; accessToken: string }>>(
    '/auth/login',
    payload,
  );
  await AsyncStorage.setItem(TOKEN_STORAGE_KEY, response.data.data.accessToken);
  return response.data.data;
}

export async function logout() {
  await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
}

export async function getStoredToken() {
  return AsyncStorage.getItem(TOKEN_STORAGE_KEY);
}
