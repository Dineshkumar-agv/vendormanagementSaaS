# Database Layer

## Schema Scope

The PostgreSQL schema is defined in `schema.prisma` and mapped to snake_case database tables:

- `users`: vendor/staff/admin accounts.
- `customers`: vendor-scoped customer records.
- `orders`: order header, fulfillment type, credit, due date, and status.
- `order_items`: material line items.
- `deliveries`: one optional delivery record for delivery orders.
- `pickups`: one optional pickup record for pickup orders.
- `payments`: payment history against orders.

## Important Constraints

- `users.mobile` is globally unique.
- `customers` are unique by `(vendor_id, mobile)`.
- Order totals and credit days are non-negative.
- Order item quantity must be positive.
- Payment amount must be positive.
- Delivery and pickup rows are one-to-one with orders through unique `order_id`.

## Apply Locally

```bash
docker compose up -d
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

## Production Migration

```bash
npx prisma migrate deploy
```

## Demo Data

The seed creates:

- Vendor: `Demo Building Supplies`
- Login mobile: `9876543210`
- Mock OTP: `123456`
- One delivery order
- One pickup order
- One partial payment
