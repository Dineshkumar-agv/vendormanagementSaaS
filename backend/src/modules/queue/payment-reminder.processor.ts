import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUES } from '../../common/constants/queues';

@Processor(QUEUES.PAYMENT_REMINDERS)
export class PaymentReminderProcessor extends WorkerHost {
  private readonly logger = new Logger(PaymentReminderProcessor.name);

  async process(job: Job<{ orderId: string; dueDate: string }>) {
    this.logger.log(`Payment reminder queued for order ${job.data.orderId}, due ${job.data.dueDate}`);
    return { notified: true };
  }
}
