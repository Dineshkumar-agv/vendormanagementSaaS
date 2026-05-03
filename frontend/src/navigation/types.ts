export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
};

export type OrdersStackParamList = {
  OrdersList: undefined;
  OrderDetail: { orderId: string };
  Delivery: { orderId?: string };
  Pickup: { orderId?: string };
};

export type MainTabParamList = {
  Dashboard: undefined;
  CreateOrder: undefined;
  Orders: undefined;
  Payments: undefined;
};
