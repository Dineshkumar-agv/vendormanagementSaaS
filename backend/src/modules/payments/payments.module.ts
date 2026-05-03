import { Module } from '@nestjs/common';
import { PrismaService } from '../../config/prisma.service';
import { OrdersModule } from '../orders/orders.module';
import { QueueModule } from '../queue/queue.module';
import { PaymentsController } from './payments.controller';
import { PaymentsRepository } from './payments.repository';
import { PaymentsService } from './payments.service';

@Module({
  imports: [OrdersModule, QueueModule],
  controllers: [PaymentsController],
  providers: [PaymentsService, PaymentsRepository, PrismaService],
  exports: [PaymentsService, PaymentsRepository],
})
export class PaymentsModule {}
