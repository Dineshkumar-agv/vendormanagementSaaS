import { IsString, MinLength } from 'class-validator';

export class AssignDriverDto {
  @IsString()
  @MinLength(2)
  driverName: string;

  @IsString()
  @MinLength(3)
  vehicleNumber: string;
}
