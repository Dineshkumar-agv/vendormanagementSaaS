# Frontend Implementation

## Architecture

The mobile app uses a plain React Native CLI structure:

- `App.tsx`: App providers and root navigation.
- `src/api`: Centralized Axios integration.
- `src/context`: Authentication state and token persistence.
- `src/components`: Shared UI primitives.
- `src/screens`: Product screens.
- `android`: Android native project files.

## Completed Screens

- Login: Mock OTP login and token persistence.
- Dashboard: Orders today, pending deliveries, pending pickups, outstanding amount.
- Create Order: Customer selection, material entry, fulfillment type switch, delivery/pickup conditional fields.
- Orders List: Vendor orders with status and amount.
- Order Detail: Customer, items, payment summary, fulfillment action routing.
- Delivery: Assign driver, mark dispatched, mark delivered.
- Pickup: Mark ready, confirm pickup.
- Payment: Outstanding payments, add payment, payment history.

## Backend Contract

The app consumes the NestJS API at:

```text
GET /dashboard
POST /auth/request-otp
POST /auth/login
GET /customers
POST /customers
GET /orders
GET /orders/:id
POST /orders
PATCH /fulfillment/delivery/:orderId/assign-driver
PATCH /fulfillment/delivery/:orderId/dispatch
PATCH /fulfillment/delivery/:orderId/deliver
PATCH /fulfillment/pickup/:orderId/ready
PATCH /fulfillment/pickup/:orderId/confirm
GET /payments/outstanding/all
POST /payments/:orderId
GET /payments/:orderId/history
```
