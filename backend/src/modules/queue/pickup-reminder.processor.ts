import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUES } from '../../common/constants/queues';

@Processor(QUEUES.PICKUP_REMINDERS)
export class PickupReminderProcessor extends WorkerHost {
  private readonly logger = new Logger(PickupReminderProcessor.name);

  async process(job: Job<{ orderId: string }>) {
    this.logger.log(`Pickup reminder queued for order ${job.data.orderId}`);
    return { notified: true };
  }
}
