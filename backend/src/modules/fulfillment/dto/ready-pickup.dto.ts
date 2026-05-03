import { IsMobilePhone, IsString, MinLength } from 'class-validator';

export class ReadyPickupDto {
  @IsString()
  @MinLength(2)
  pickupPersonName: string;

  @IsMobilePhone('en-IN')
  mobile: string;

  @IsString()
  @MinLength(3)
  vehicleNumber: string;
}
