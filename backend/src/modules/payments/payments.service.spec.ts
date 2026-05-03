import { PaymentMode } from '@prisma/client';
import { PaymentsService } from './payments.service';

describe('PaymentsService', () => {
  const ordersService = {
    getOrderById: jest.fn(),
  };
  const paymentsRepository = {
    create: jest.fn(),
    findByOrder: jest.fn(),
    getOutstandingForVendor: jest.fn(),
  };
  const reminderQueueService = {
    enqueueNotification: jest.fn(),
  };

  let service: PaymentsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new PaymentsService(
      ordersService as never,
      paymentsRepository as never,
      reminderQueueService as never,
    );
  });

  it('adds payment after confirming vendor owns order', async () => {
    ordersService.getOrderById.mockResolvedValue({ id: 'order-1' });
    paymentsRepository.create.mockResolvedValue({ id: 'payment-1', amountPaid: 500 });

    const result = await service.addPayment('vendor-1', 'order-1', {
      amountPaid: 500,
      paymentMode: PaymentMode.CASH,
    });

    expect(result.id).toBe('payment-1');
    expect(ordersService.getOrderById).toHaveBeenCalledWith('vendor-1', 'order-1');
    expect(reminderQueueService.enqueueNotification).toHaveBeenCalled();
  });
});
