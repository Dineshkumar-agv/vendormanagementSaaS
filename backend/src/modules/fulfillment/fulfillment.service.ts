import { BadRequestException, Injectable } from '@nestjs/common';
import { DeliveryStatus, FulfillmentType, OrderStatus, PickupStatus } from '@prisma/client';
import { PrismaService } from '../../config/prisma.service';
import { OrdersService } from '../orders/orders.service';
import { ReminderQueueService } from '../queue/reminder-queue.service';
import { AssignDriverDto } from './dto/assign-driver.dto';
import { ReadyPickupDto } from './dto/ready-pickup.dto';
import { FulfillmentRepository } from './fulfillment.repository';

@Injectable()
export class FulfillmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fulfillmentRepository: FulfillmentRepository,
    private readonly ordersService: OrdersService,
    private readonly reminderQueueService: ReminderQueueService,
  ) {}

  async assignDriver(vendorId: string, orderId: string, dto: AssignDriverDto) {
    const order = await this.ordersService.getOrderById(vendorId, orderId);
    this.assertDelivery(order.fulfillmentType);

    await this.fulfillmentRepository.upsertDelivery(orderId, {
      orderId,
      driverName: dto.driverName,
      vehicleNumber: dto.vehicleNumber,
      status: DeliveryStatus.ASSIGNED,
    });

    return this.ordersService.getOrderById(vendorId, orderId);
  }

  async markDispatched(vendorId: string, orderId: string) {
    const order = await this.ordersService.getOrderById(vendorId, orderId);
    this.assertDelivery(order.fulfillmentType);

    await this.prisma.$transaction([
      this.prisma.delivery.update({
        where: { orderId },
        data: { status: DeliveryStatus.DISPATCHED, dispatchTime: new Date() },
      }),
      this.prisma.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.DISPATCHED },
      }),
    ]);

    await this.reminderQueueService.enqueueNotification({
      orderId,
      type: 'DELIVERY_DISPATCHED',
      message: 'Delivery has been dispatched',
    });

    return this.ordersService.getOrderById(vendorId, orderId);
  }

  async markDelivered(vendorId: string, orderId: string) {
    const order = await this.ordersService.getOrderById(vendorId, orderId);
    this.assertDelivery(order.fulfillmentType);

    await this.prisma.$transaction([
      this.prisma.delivery.update({
        where: { orderId },
        data: { status: DeliveryStatus.DELIVERED, deliveryTime: new Date() },
      }),
      this.prisma.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.DELIVERED },
      }),
    ]);

    await this.reminderQueueService.enqueueNotification({
      orderId,
      type: 'DELIVERY_COMPLETED',
      message: 'Delivery has been completed',
    });

    return this.ordersService.getOrderById(vendorId, orderId);
  }

  async markReadyForPickup(vendorId: string, orderId: string, dto: ReadyPickupDto) {
    const order = await this.ordersService.getOrderById(vendorId, orderId);
    this.assertPickup(order.fulfillmentType);

    await this.prisma.$transaction([
      this.prisma.pickup.upsert({
        where: { orderId },
        create: {
          orderId,
          pickupPersonName: dto.pickupPersonName,
          mobile: dto.mobile,
          vehicleNumber: dto.vehicleNumber,
          status: PickupStatus.READY,
        },
        update: {
          pickupPersonName: dto.pickupPersonName,
          mobile: dto.mobile,
          vehicleNumber: dto.vehicleNumber,
          status: PickupStatus.READY,
        },
      }),
      this.prisma.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.READY_FOR_PICKUP },
      }),
    ]);

    await this.reminderQueueService.schedulePickupReminder(orderId);

    return this.ordersService.getOrderById(vendorId, orderId);
  }

  async confirmPickup(vendorId: string, orderId: string) {
    const order = await this.ordersService.getOrderById(vendorId, orderId);
    this.assertPickup(order.fulfillmentType);

    await this.prisma.$transaction([
      this.prisma.pickup.update({
        where: { orderId },
        data: { status: PickupStatus.PICKED_UP, pickupTime: new Date() },
      }),
      this.prisma.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.PICKED_UP },
      }),
    ]);

    await this.reminderQueueService.enqueueNotification({
      orderId,
      type: 'PICKUP_COMPLETED',
      message: 'Pickup has been confirmed',
    });

    return this.ordersService.getOrderById(vendorId, orderId);
  }

  private assertDelivery(type: FulfillmentType) {
    if (type !== FulfillmentType.DELIVERY) {
      throw new BadRequestException('Order is not configured for delivery');
    }
  }

  private assertPickup(type: FulfillmentType) {
    if (type !== FulfillmentType.PICKUP) {
      throw new BadRequestException('Order is not configured for pickup');
    }
  }
}
