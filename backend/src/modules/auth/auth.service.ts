import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import { LoginDto } from './dto/login.dto';
import { RequestOtpDto } from './dto/request-otp.dto';
import { UsersRepository } from '../users/users.repository';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
    private readonly usersRepository: UsersRepository,
  ) {}

  async requestOtp(dto: RequestOtpDto) {
    const otp = this.configService.get<string>('MOCK_OTP', '123456');
    this.logger.log(`Mock OTP requested for ${dto.mobile}`);

    return {
      mobile: dto.mobile,
      message: 'OTP generated successfully',
      otp,
    };
  }

  async login(dto: LoginDto) {
    const expectedOtp = this.configService.get<string>('MOCK_OTP', '123456');
    if (dto.otp !== expectedOtp) {
      throw new UnauthorizedException('Invalid OTP');
    }

    const user = await this.usersRepository.upsertByMobile({
      mobile: dto.mobile,
      name: dto.name,
      role: UserRole.VENDOR,
    });

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      mobile: user.mobile,
      role: user.role,
    });

    return { user, accessToken };
  }
}
