import { PaymentMode } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, IsPositive } from 'class-validator';

export class AddPaymentDto {
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  amountPaid: number;

  @IsEnum(PaymentMode)
  paymentMode: PaymentMode;

  @IsOptional()
  @IsString()
  paymentDate?: string;
}
