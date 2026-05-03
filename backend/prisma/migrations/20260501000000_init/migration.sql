CREATE TYPE "UserRole" AS ENUM ('VENDOR', 'STAFF', 'ADMIN');
CREATE TYPE "FulfillmentType" AS ENUM ('DELIVERY', 'PICKUP');
CREATE TYPE "OrderStatus" AS ENUM ('CREATED', 'READY_FOR_PICKUP', 'DISPATCHED', 'DELIVERED', 'PICKED_UP', 'CANCELLED');
CREATE TYPE "DeliveryStatus" AS ENUM ('ASSIGNED', 'DISPATCHED', 'DELIVERED');
CREATE TYPE "PickupStatus" AS ENUM ('READY', 'PICKED_UP');
CREATE TYPE "PaymentMode" AS ENUM ('CASH', 'UPI', 'BANK_TRANSFER', 'CARD', 'CHEQUE', 'CREDIT_ADJUSTMENT');

CREATE TABLE "users" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "mobile" TEXT NOT NULL,
  "role" "UserRole" NOT NULL DEFAULT 'VENDOR',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "customers" (
  "id" TEXT NOT NULL,
  "vendor_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "mobile" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "orders" (
  "id" TEXT NOT NULL,
  "vendor_id" TEXT NOT NULL,
  "customer_id" TEXT NOT NULL,
  "fulfillment_type" "FulfillmentType" NOT NULL,
  "status" "OrderStatus" NOT NULL DEFAULT 'CREATED',
  "total_amount" DECIMAL(12,2) NOT NULL,
  "credit_days" INTEGER NOT NULL,
  "due_date" TIMESTAMP(3) NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "order_items" (
  "id" TEXT NOT NULL,
  "order_id" TEXT NOT NULL,
  "material_name" TEXT NOT NULL,
  "quantity" DECIMAL(12,3) NOT NULL,
  "price" DECIMAL(12,2) NOT NULL,
  CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "deliveries" (
  "id" TEXT NOT NULL,
  "order_id" TEXT NOT NULL,
  "driver_name" TEXT NOT NULL,
  "vehicle_number" TEXT NOT NULL,
  "dispatch_time" TIMESTAMP(3),
  "delivery_time" TIMESTAMP(3),
  "status" "DeliveryStatus" NOT NULL DEFAULT 'ASSIGNED',
  CONSTRAINT "deliveries_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "pickups" (
  "id" TEXT NOT NULL,
  "order_id" TEXT NOT NULL,
  "pickup_person_name" TEXT NOT NULL,
  "mobile" TEXT NOT NULL,
  "vehicle_number" TEXT NOT NULL,
  "pickup_time" TIMESTAMP(3),
  "status" "PickupStatus" NOT NULL DEFAULT 'READY',
  CONSTRAINT "pickups_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "payments" (
  "id" TEXT NOT NULL,
  "order_id" TEXT NOT NULL,
  "amount_paid" DECIMAL(12,2) NOT NULL,
  "payment_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "payment_mode" "PaymentMode" NOT NULL,
  CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_mobile_key" ON "users"("mobile");
CREATE UNIQUE INDEX "customers_vendor_id_mobile_key" ON "customers"("vendor_id", "mobile");
CREATE INDEX "customers_vendor_id_idx" ON "customers"("vendor_id");
CREATE INDEX "orders_vendor_id_created_at_idx" ON "orders"("vendor_id", "created_at");
CREATE INDEX "orders_vendor_id_due_date_idx" ON "orders"("vendor_id", "due_date");
CREATE INDEX "orders_vendor_id_fulfillment_type_status_idx" ON "orders"("vendor_id", "fulfillment_type", "status");
CREATE INDEX "orders_customer_id_idx" ON "orders"("customer_id");
CREATE INDEX "orders_status_idx" ON "orders"("status");
CREATE INDEX "order_items_order_id_idx" ON "order_items"("order_id");
CREATE UNIQUE INDEX "deliveries_order_id_key" ON "deliveries"("order_id");
CREATE UNIQUE INDEX "pickups_order_id_key" ON "pickups"("order_id");
CREATE INDEX "payments_order_id_idx" ON "payments"("order_id");
CREATE INDEX "payments_payment_date_idx" ON "payments"("payment_date");

ALTER TABLE "orders" ADD CONSTRAINT "orders_total_amount_non_negative" CHECK ("total_amount" >= 0);
ALTER TABLE "orders" ADD CONSTRAINT "orders_credit_days_non_negative" CHECK ("credit_days" >= 0);
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_quantity_positive" CHECK ("quantity" > 0);
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_price_non_negative" CHECK ("price" >= 0);
ALTER TABLE "payments" ADD CONSTRAINT "payments_amount_paid_positive" CHECK ("amount_paid" > 0);

ALTER TABLE "customers" ADD CONSTRAINT "customers_vendor_id_fkey" FOREIGN KEY ("vendor_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "orders" ADD CONSTRAINT "orders_vendor_id_fkey" FOREIGN KEY ("vendor_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "orders" ADD CONSTRAINT "orders_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "deliveries" ADD CONSTRAINT "deliveries_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "pickups" ADD CONSTRAINT "pickups_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
