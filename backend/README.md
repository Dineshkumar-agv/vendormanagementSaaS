# Building Material Vendor Management Backend

Production-ready modular monolith backend built with NestJS, Prisma, PostgreSQL, Redis, and BullMQ.

## Setup

```bash
npm install
cp .env.example .env
docker compose up -d
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev
```

API base URL:

```text
http://localhost:3000/api/v1
```

## Core Flow

1. Request OTP: `POST /auth/request-otp`
2. Login: `POST /auth/login`
3. Use `Authorization: Bearer <accessToken>`
4. Create customers: `POST /customers`
5. Create delivery or pickup orders: `POST /orders`
6. Fulfill:
   - Delivery: assign driver, dispatch, deliver
   - Pickup: mark ready, confirm pickup
7. Add payments: `POST /payments/:orderId`
8. View dashboard: `GET /dashboard`

## Modules

- `AuthModule`: mock OTP login and JWT generation.
- `UsersModule`: vendor user management.
- `CustomersModule`: vendor-scoped customers.
- `OrdersModule`: order creation, listing, detail, updates.
- `FulfillmentModule`: delivery and pickup state transitions.
- `PaymentsModule`: payment history and outstanding tracking.
- `DashboardModule`: daily orders, pending fulfillment, outstanding payments.
- `QueueModule`: BullMQ reminders and notifications.
