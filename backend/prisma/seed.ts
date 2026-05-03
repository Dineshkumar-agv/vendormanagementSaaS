import {
  DeliveryStatus,
  FulfillmentType,
  OrderStatus,
  PaymentMode,
  PickupStatus,
  PrismaClient,
  UserRole,
} from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const vendor = await prisma.user.upsert({
    where: { mobile: '9876543210' },
    update: { name: 'Demo Building Supplies' },
    create: {
      name: 'Demo Building Supplies',
      mobile: '9876543210',
      role: UserRole.VENDOR,
    },
  });

  const deliveryCustomer = await prisma.customer.upsert({
    where: {
      vendorId_mobile: {
        vendorId: vendor.id,
        mobile: '9876501234',
      },
    },
    update: {
      name: 'Ravi Construction',
      address: 'Warehouse Road, Bengaluru',
    },
    create: {
      vendorId: vendor.id,
      name: 'Ravi Construction',
      mobile: '9876501234',
      address: 'Warehouse Road, Bengaluru',
    },
  });

  const pickupCustomer = await prisma.customer.upsert({
    where: {
      vendorId_mobile: {
        vendorId: vendor.id,
        mobile: '9876505678',
      },
    },
    update: {
      name: 'Mehta Contractors',
      address: 'Ring Road, Pune',
    },
    create: {
      vendorId: vendor.id,
      name: 'Mehta Contractors',
      mobile: '9876505678',
      address: 'Ring Road, Pune',
    },
  });

  await prisma.order.deleteMany({ where: { vendorId: vendor.id } });

  const deliveryDueDate = new Date();
  deliveryDueDate.setDate(deliveryDueDate.getDate() + 7);

  const pickupDueDate = new Date();
  pickupDueDate.setDate(pickupDueDate.getDate() + 3);

  await prisma.order.create({
    data: {
      vendorId: vendor.id,
      customerId: deliveryCustomer.id,
      fulfillmentType: FulfillmentType.DELIVERY,
      status: OrderStatus.DISPATCHED,
      totalAmount: 25000,
      creditDays: 7,
      dueDate: deliveryDueDate,
      items: {
        create: [
          {
            materialName: 'Cement Bags',
            quantity: 100,
            price: 250,
          },
        ],
      },
      delivery: {
        create: {
          driverName: 'Mahesh',
          vehicleNumber: 'KA01AB1234',
          dispatchTime: new Date(),
          status: DeliveryStatus.DISPATCHED,
        },
      },
      payments: {
        create: [
          {
            amountPaid: 5000,
            paymentMode: PaymentMode.UPI,
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      vendorId: vendor.id,
      customerId: pickupCustomer.id,
      fulfillmentType: FulfillmentType.PICKUP,
      status: OrderStatus.READY_FOR_PICKUP,
      totalAmount: 18000,
      creditDays: 3,
      dueDate: pickupDueDate,
      items: {
        create: [
          {
            materialName: 'Steel Rods',
            quantity: 40,
            price: 450,
          },
        ],
      },
      pickup: {
        create: {
          pickupPersonName: 'Suresh',
          mobile: '9876509876',
          vehicleNumber: 'KA03CD9876',
          status: PickupStatus.READY,
        },
      },
    },
  });

  console.log('Seed data created');
  console.log(`Demo login mobile: ${vendor.mobile}`);
  console.log('Demo OTP: 123456');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
