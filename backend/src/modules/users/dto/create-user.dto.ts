import { UserRole } from '@prisma/client';
import { IsEnum, IsMobilePhone, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsMobilePhone('en-IN')
  mobile: string;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
