import { ConflictException, Injectable } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(dto: CreateUserDto) {
    const existing = await this.usersRepository.findByMobile(dto.mobile);
    if (existing) {
      throw new ConflictException('Mobile number already registered');
    }

    return this.usersRepository.create({
      name: dto.name,
      mobile: dto.mobile,
      role: dto.role ?? UserRole.VENDOR,
    });
  }

  findById(id: string) {
    return this.usersRepository.findById(id);
  }
}
