import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUES } from '../../common/constants/queues';
import { NotificationJob } from './types/notification-job.type';

@Processor(QUEUES.NOTIFICATIONS)
export class NotificationProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationProcessor.name);

  async process(job: Job<NotificationJob>) {
    this.logger.log(`${job.data.type} for order ${job.data.orderId}: ${job.data.message}`);
    return { sent: true };
  }
}
