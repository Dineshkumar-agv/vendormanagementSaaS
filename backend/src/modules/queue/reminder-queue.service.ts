import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { QUEUES } from '../../common/constants/queues';
import { NotificationJob } from './types/notification-job.type';

@Injectable()
export class ReminderQueueService {
  constructor(
    @InjectQueue(QUEUES.PAYMENT_REMINDERS) private readonly paymentReminderQueue: Queue,
    @InjectQueue(QUEUES.PICKUP_REMINDERS) private readonly pickupReminderQueue: Queue,
    @InjectQueue(QUEUES.NOTIFICATIONS) private readonly notificationQueue: Queue,
  ) {}

  async schedulePaymentReminder(orderId: string, dueDate: Date) {
    const delay = Math.max(dueDate.getTime() - Date.now(), 0);
    await this.paymentReminderQueue.add(
      'payment-due',
      { orderId, dueDate: dueDate.toISOString() },
      { delay, attempts: 3, backoff: { type: 'exponential', delay: 5000 } },
    );
  }

  async schedulePickupReminder(orderId: string) {
    await this.pickupReminderQueue.add(
      'pickup-ready',
      { orderId },
      { delay: 60 * 60 * 1000, attempts: 3, backoff: { type: 'exponential', delay: 5000 } },
    );
  }

  async enqueueNotification(payload: NotificationJob) {
    await this.notificationQueue.add('notify', payload, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
    });
  }
}
