import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../config/prisma.service';

@Injectable()
export class PaymentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.PaymentUncheckedCreateInput) {
    return this.prisma.payment.create({ data });
  }

  findByOrder(orderId: string) {
    return this.prisma.payment.findMany({
      where: { orderId },
      orderBy: { paymentDate: 'desc' },
    });
  }

  async getOutstandingForVendor(vendorId: string) {
    const orders = await this.prisma.order.findMany({
      where: { vendorId },
      include: { payments: true, customer: true },
      orderBy: { dueDate: 'asc' },
    });

    return orders
      .map((order) => {
        const paid = order.payments.reduce((sum, payment) => sum + Number(payment.amountPaid), 0);
        const outstanding = Number(order.totalAmount) - paid;
        return {
          orderId: order.id,
          customer: order.customer,
          totalAmount: Number(order.totalAmount),
          paid,
          outstanding,
          dueDate: order.dueDate,
        };
      })
      .filter((entry) => entry.outstanding > 0);
  }
}
