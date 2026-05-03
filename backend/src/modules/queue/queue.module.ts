import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { QUEUES } from '../../common/constants/queues';
import { NotificationProcessor } from './notification.processor';
import { PaymentReminderProcessor } from './payment-reminder.processor';
import { PickupReminderProcessor } from './pickup-reminder.processor';
import { ReminderQueueService } from './reminder-queue.service';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: QUEUES.PAYMENT_REMINDERS },
      { name: QUEUES.PICKUP_REMINDERS },
      { name: QUEUES.NOTIFICATIONS },
    ),
  ],
  providers: [
    ReminderQueueService,
    PaymentReminderProcessor,
    PickupReminderProcessor,
    NotificationProcessor,
  ],
  exports: [ReminderQueueService, BullModule],
})
export class QueueModule {}
