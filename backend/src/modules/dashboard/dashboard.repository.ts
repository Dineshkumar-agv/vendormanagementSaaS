import { Injectable } from '@nestjs/common';
import { DeliveryStatus, OrderStatus, PickupStatus } from '@prisma/client';
import { PrismaService } from '../../config/prisma.service';

@Injectable()
export class DashboardRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getInsights(vendorId: string) {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);

    const [totalOrdersToday, pendingDeliveries, pendingPickups, orders] = await Promise.all([
      this.prisma.order.count({
        where: {
          vendorId,
          createdAt: { gte: startOfToday, lt: endOfToday },
        },
      }),
      this.prisma.delivery.count({
        where: {
          status: { in: [DeliveryStatus.ASSIGNED, DeliveryStatus.DISPATCHED] },
          order: { vendorId },
        },
      }),
      this.prisma.pickup.count({
        where: {
          status: PickupStatus.READY,
          order: { vendorId, status: { in: [OrderStatus.CREATED, OrderStatus.READY_FOR_PICKUP] } },
        },
      }),
      this.prisma.order.findMany({
        where: { vendorId },
        include: { payments: true },
      }),
    ]);

    const outstandingPayments = orders.reduce((sum, order) => {
      const paid = order.payments.reduce((paymentSum, payment) => paymentSum + Number(payment.amountPaid), 0);
      return sum + Math.max(Number(order.totalAmount) - paid, 0);
    }, 0);

    return {
      totalOrdersToday,
      pendingDeliveries,
      pendingPickups,
      outstandingPayments,
    };
  }
}
