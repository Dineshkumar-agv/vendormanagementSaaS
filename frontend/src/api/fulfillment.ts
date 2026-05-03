import { apiClient } from './client';
import { ApiResponse, Order } from '../types/api';

export async function assignDriver(orderId: string, driverName: string, vehicleNumber: string) {
  const response = await apiClient.patch<ApiResponse<Order>>(
    `/fulfillment/delivery/${orderId}/assign-driver`,
    { driverName, vehicleNumber },
  );
  return response.data.data;
}

export async function markDispatched(orderId: string) {
  const response = await apiClient.patch<ApiResponse<Order>>(
    `/fulfillment/delivery/${orderId}/dispatch`,
  );
  return response.data.data;
}

export async function markDelivered(orderId: string) {
  const response = await apiClient.patch<ApiResponse<Order>>(
    `/fulfillment/delivery/${orderId}/deliver`,
  );
  return response.data.data;
}

export async function markReadyForPickup(
  orderId: string,
  pickupPersonName: string,
  mobile: string,
  vehicleNumber: string,
) {
  const response = await apiClient.patch<ApiResponse<Order>>(`/fulfillment/pickup/${orderId}/ready`, {
    pickupPersonName,
    mobile,
    vehicleNumber,
  });
  return response.data.data;
}

export async function confirmPickup(orderId: string) {
  const response = await apiClient.patch<ApiResponse<Order>>(
    `/fulfillment/pickup/${orderId}/confirm`,
  );
  return response.data.data;
}
