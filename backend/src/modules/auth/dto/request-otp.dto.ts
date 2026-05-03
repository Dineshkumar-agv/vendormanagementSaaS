import { IsMobilePhone, IsString, MinLength } from 'class-validator';

export class RequestOtpDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsMobilePhone('en-IN')
  mobile: string;
}
