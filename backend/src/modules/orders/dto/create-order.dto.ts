import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { FulfillmentType } from '@prisma/client';
import { OrderItemDto } from './order-item.dto';

export class CreateOrderDto {
  @IsString()
  customerId: string;

  @IsEnum(FulfillmentType)
  fulfillmentType: FulfillmentType;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  totalAmount: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  creditDays: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @IsOptional()
  @IsString()
  driverName?: string;

  @IsOptional()
  @IsString()
  deliveryVehicleNumber?: string;

  @IsOptional()
  @IsString()
  pickupPersonName?: string;

  @IsOptional()
  @IsString()
  pickupMobile?: string;

  @IsOptional()
  @IsString()
  pickupVehicleNumber?: string;
}
