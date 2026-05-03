import { IsMobilePhone, IsString, MinLength } from 'class-validator';

export class CreateCustomerDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsMobilePhone('en-IN')
  mobile: string;

  @IsString()
  @MinLength(5)
  address: string;
}
