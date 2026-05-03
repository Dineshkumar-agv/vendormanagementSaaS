export type ApiResponse<T> = {
  success: boolean;
  data: T;
};

export type User = {
  id: string;
  name: string;
  mobile: string;
  role: 'VENDOR' | 'STAFF' | 'ADMIN';
};

export type Customer = {
  id: string;
  vendorId: string;
  name: string;
  mobile: string;
  address: string;
};

export type FulfillmentType = 'DELIVERY' | 'PICKUP';
export type OrderStatus =
  | 'CREATED'
  | 'READY_FOR_PICKUP'
  | 'DISPATCHED'
  | 'DELIVERED'
  | 'PICKED_UP'
  | 'CANCELLED';

export type OrderItem = {
  id: string;
  materialName: string;
  quantity: string | number;
  price: string | number;
};

export type Delivery = {
  id: string;
  driverName: string;
  vehicleNumber: string;
  dispatchTime?: string;
  deliveryTime?: string;
  status: 'ASSIGNED' | 'DISPATCHED' | 'DELIVERED';
};

export type Pickup = {
  id: string;
  pickupPersonName: string;
  mobile: string;
  vehicleNumber: string;
  pickupTime?: string;
  status: 'READY' | 'PICKED_UP';
};

export type Payment = {
  id: string;
  orderId: string;
  amountPaid: string | number;
  paymentDate: string;
  paymentMode: PaymentMode;
};

export type PaymentMode =
  | 'CASH'
  | 'UPI'
  | 'BANK_TRANSFER'
  | 'CARD'
  | 'CHEQUE'
  | 'CREDIT_ADJUSTMENT';

export type Order = {
  id: string;
  vendorId: string;
  customerId: string;
  fulfillmentType: FulfillmentType;
  status: OrderStatus;
  totalAmount: string | number;
  creditDays: number;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  customer?: Customer;
  items: OrderItem[];
  delivery?: Delivery | null;
  pickup?: Pickup | null;
  payments: Payment[];
};

export type DashboardInsights = {
  totalOrdersToday: number;
  pendingDeliveries: number;
  pendingPickups: number;
  outstandingPayments: number;
};

export type OutstandingPayment = {
  orderId: string;
  customer: Customer;
  totalAmount: number;
  paid: number;
  outstanding: number;
  dueDate: string;
};
