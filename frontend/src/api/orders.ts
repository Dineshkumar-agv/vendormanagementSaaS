import { apiClient } from './client';
import { ApiResponse, FulfillmentType, Order } from '../types/api';

export type CreateOrderItemPayload = {
  materialName: string;
  quantity: number;
  price: number;
};

export type CreateOrderPayload = {
  customerId: string;
  fulfillmentType: FulfillmentType;
  totalAmount: number;
  creditDays: number;
  items: CreateOrderItemPayload[];
  driverName?: string;
  deliveryVehicleNumber?: string;
  pickupPersonName?: string;
  pickupMobile?: string;
  pickupVehicleNumber?: string;
};

export async function getOrders() {
  const response = await apiClient.get<ApiResponse<Order[]>>('/orders');
  return response.data.data;
}

export async function getOrderById(orderId: string) {
  const response = await apiClient.get<ApiResponse<Order>>(`/orders/${orderId}`);
  return response.data.data;
}

export async function createOrder(payload: CreateOrderPayload) {
  const response = await apiClient.post<ApiResponse<Order>>('/orders', payload);
  return response.data.data;
}
