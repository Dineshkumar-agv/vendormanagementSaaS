import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { FulfillmentType, OrderStatus, PickupStatus } from '@prisma/client';
import { PrismaService } from '../../config/prisma.service';
import { CustomersRepository } from '../customers/customers.repository';
import { ReminderQueueService } from '../queue/reminder-queue.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrdersRepository } from './orders.repository';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly customersRepository: CustomersRepository,
    private readonly ordersRepository: OrdersRepository,
    private readonly reminderQueueService: ReminderQueueService,
  ) {}

  async createOrder(vendorId: string, dto: CreateOrderDto) {
    const customer = await this.customersRepository.findByIdForVendor(dto.customerId, vendorId);
    if (!customer) {
      throw new NotFoundException('Customer not found for vendor');
    }

    this.validateFulfillmentFields(dto);

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + dto.creditDays);

    const order = await this.prisma.$transaction(async (tx) => {
      return tx.order.create({
        data: {
          vendorId,
          customerId: dto.customerId,
          fulfillmentType: dto.fulfillmentType,
          status: OrderStatus.CREATED,
          totalAmount: dto.totalAmount,
          creditDays: dto.creditDays,
          dueDate,
          items: {
            create: dto.items.map((item) => ({
              materialName: item.materialName,
              quantity: item.quantity,
              price: item.price,
            })),
          },
          delivery:
            dto.fulfillmentType === FulfillmentType.DELIVERY
              ? {
                  create: {
                    driverName: dto.driverName!,
                    vehicleNumber: dto.deliveryVehicleNumber!,
                  },
                }
              : undefined,
          pickup:
            dto.fulfillmentType === FulfillmentType.PICKUP
              ? {
                  create: {
                    pickupPersonName: dto.pickupPersonName!,
                    mobile: dto.pickupMobile!,
                    vehicleNumber: dto.pickupVehicleNumber!,
                    status: PickupStatus.READY,
                  },
                }
              : undefined,
        },
        include: { customer: true, items: true, delivery: true, pickup: true, payments: true },
      });
    });

    await this.reminderQueueService.schedulePaymentReminder(order.id, dueDate);
    if (dto.fulfillmentType === FulfillmentType.PICKUP) {
      await this.reminderQueueService.schedulePickupReminder(order.id);
    }

    return order;
  }

  getOrders(vendorId: string) {
    return this.ordersRepository.findMany(vendorId);
  }

  async getOrderById(vendorId: string, id: string) {
    const order = await this.ordersRepository.findByIdForVendor(id, vendorId);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateOrder(vendorId: string, id: string, dto: UpdateOrderDto) {
    await this.getOrderById(vendorId, id);

    const updateData = { ...dto };
    if (dto.creditDays !== undefined) {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + dto.creditDays);
      Object.assign(updateData, { dueDate });
    }

    await this.ordersRepository.update(id, vendorId, updateData);
    return this.getOrderById(vendorId, id);
  }

  private validateFulfillmentFields(dto: CreateOrderDto) {
    if (dto.fulfillmentType === FulfillmentType.DELIVERY) {
      if (!dto.driverName || !dto.deliveryVehicleNumber) {
        throw new BadRequestException('Delivery orders require driverName and deliveryVehicleNumber');
      }
    }

    if (dto.fulfillmentType === FulfillmentType.PICKUP) {
      if (!dto.pickupPersonName || !dto.pickupMobile || !dto.pickupVehicleNumber) {
        throw new BadRequestException(
          'Pickup orders require pickupPersonName, pickupMobile and pickupVehicleNumber',
        );
      }
    }
  }
}
