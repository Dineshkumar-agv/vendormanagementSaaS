import { BadRequestException, NotFoundException } from '@nestjs/common';
import { FulfillmentType } from '@prisma/client';
import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  const prisma = {
    $transaction: jest.fn(),
  };
  const customersRepository = {
    findByIdForVendor: jest.fn(),
  };
  const ordersRepository = {
    findMany: jest.fn(),
    findByIdForVendor: jest.fn(),
    update: jest.fn(),
  };
  const reminderQueueService = {
    schedulePaymentReminder: jest.fn(),
    schedulePickupReminder: jest.fn(),
  };

  let service: OrdersService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new OrdersService(
      prisma as never,
      customersRepository as never,
      ordersRepository as never,
      reminderQueueService as never,
    );
  });

  it('creates a pickup order and schedules reminders', async () => {
    customersRepository.findByIdForVendor.mockResolvedValue({ id: 'customer-1' });
    prisma.$transaction.mockResolvedValue({
      id: 'order-1',
      fulfillmentType: FulfillmentType.PICKUP,
      dueDate: new Date(),
    });

    const result = await service.createOrder('vendor-1', {
      customerId: 'customer-1',
      fulfillmentType: FulfillmentType.PICKUP,
      totalAmount: 1000,
      creditDays: 2,
      pickupPersonName: 'Ravi',
      pickupMobile: '9876543210',
      pickupVehicleNumber: 'KA01AB1111',
      items: [{ materialName: 'Sand', quantity: 1, price: 1000 }],
    });

    expect(result.id).toBe('order-1');
    expect(reminderQueueService.schedulePaymentReminder).toHaveBeenCalled();
    expect(reminderQueueService.schedulePickupReminder).toHaveBeenCalledWith('order-1');
  });

  it('rejects delivery orders without driver fields', async () => {
    customersRepository.findByIdForVendor.mockResolvedValue({ id: 'customer-1' });

    await expect(
      service.createOrder('vendor-1', {
        customerId: 'customer-1',
        fulfillmentType: FulfillmentType.DELIVERY,
        totalAmount: 1000,
        creditDays: 2,
        items: [{ materialName: 'Sand', quantity: 1, price: 1000 }],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('throws when customer does not belong to vendor', async () => {
    customersRepository.findByIdForVendor.mockResolvedValue(null);

    await expect(
      service.createOrder('vendor-1', {
        customerId: 'missing',
        fulfillmentType: FulfillmentType.PICKUP,
        totalAmount: 1000,
        creditDays: 2,
        pickupPersonName: 'Ravi',
        pickupMobile: '9876543210',
        pickupVehicleNumber: 'KA01AB1111',
        items: [{ materialName: 'Sand', quantity: 1, price: 1000 }],
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
