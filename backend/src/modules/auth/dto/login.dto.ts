import { IsMobilePhone, IsString, Length, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsMobilePhone('en-IN')
  mobile: string;

  @IsString()
  @Length(4, 8)
  otp: string;
}
