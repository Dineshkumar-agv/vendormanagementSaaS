import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../config/prisma.service';

@Injectable()
export class OrdersRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.OrderUncheckedCreateInput) {
    return this.prisma.order.create({
      data,
      include: { customer: true, items: true, delivery: true, pickup: true, payments: true },
    });
  }

  findMany(vendorId: string) {
    return this.prisma.order.findMany({
      where: { vendorId },
      include: { customer: true, items: true, delivery: true, pickup: true, payments: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  findByIdForVendor(id: string, vendorId: string) {
    return this.prisma.order.findFirst({
      where: { id, vendorId },
      include: { customer: true, items: true, delivery: true, pickup: true, payments: true },
    });
  }

  update(id: string, vendorId: string, data: Prisma.OrderUpdateInput) {
    return this.prisma.order.updateMany({
      where: { id, vendorId },
      data,
    });
  }
}
