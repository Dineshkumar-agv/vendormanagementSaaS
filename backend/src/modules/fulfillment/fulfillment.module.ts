import { Module } from '@nestjs/common';
import { PrismaService } from '../../config/prisma.service';
import { OrdersModule } from '../orders/orders.module';
import { QueueModule } from '../queue/queue.module';
import { FulfillmentController } from './fulfillment.controller';
import { FulfillmentRepository } from './fulfillment.repository';
import { FulfillmentService } from './fulfillment.service';

@Module({
  imports: [OrdersModule, QueueModule],
  controllers: [FulfillmentController],
  providers: [FulfillmentService, FulfillmentRepository, PrismaService],
})
export class FulfillmentModule {}
