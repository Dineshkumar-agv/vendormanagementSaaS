import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../config/prisma.service';

@Injectable()
export class FulfillmentRepository {
  constructor(private readonly prisma: PrismaService) {}

  upsertDelivery(orderId: string, data: Prisma.DeliveryUncheckedCreateInput) {
    return this.prisma.delivery.upsert({
      where: { orderId },
      create: data,
      update: {
        driverName: data.driverName,
        vehicleNumber: data.vehicleNumber,
      },
    });
  }

  updateDelivery(orderId: string, data: Prisma.DeliveryUpdateInput) {
    return this.prisma.delivery.update({ where: { orderId }, data });
  }

  upsertPickup(orderId: string, data: Prisma.PickupUncheckedCreateInput) {
    return this.prisma.pickup.upsert({
      where: { orderId },
      create: data,
      update: {
        pickupPersonName: data.pickupPersonName,
        mobile: data.mobile,
        vehicleNumber: data.vehicleNumber,
        status: data.status,
      },
    });
  }

  updatePickup(orderId: string, data: Prisma.PickupUpdateInput) {
    return this.prisma.pickup.update({ where: { orderId }, data });
  }
}
