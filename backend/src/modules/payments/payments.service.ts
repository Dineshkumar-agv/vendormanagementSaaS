import { Injectable } from '@nestjs/common';
import { OrdersService } from '../orders/orders.service';
import { ReminderQueueService } from '../queue/reminder-queue.service';
import { AddPaymentDto } from './dto/add-payment.dto';
import { PaymentsRepository } from './payments.repository';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly paymentsRepository: PaymentsRepository,
    private readonly reminderQueueService: ReminderQueueService,
  ) {}

  async addPayment(vendorId: string, orderId: string, dto: AddPaymentDto) {
    await this.ordersService.getOrderById(vendorId, orderId);

    const payment = await this.paymentsRepository.create({
      orderId,
      amountPaid: dto.amountPaid,
      paymentMode: dto.paymentMode,
      paymentDate: dto.paymentDate ? new Date(dto.paymentDate) : new Date(),
    });

    await this.reminderQueueService.enqueueNotification({
      orderId,
      type: 'PAYMENT_RECEIVED',
      message: `Payment received: ${dto.amountPaid}`,
    });

    return payment;
  }

  async getPaymentHistory(vendorId: string, orderId: string) {
    await this.ordersService.getOrderById(vendorId, orderId);
    return this.paymentsRepository.findByOrder(orderId);
  }

  getOutstanding(vendorId: string) {
    return this.paymentsRepository.getOutstandingForVendor(vendorId);
  }
}
