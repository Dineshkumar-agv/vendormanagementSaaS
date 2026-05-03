import { Injectable } from '@nestjs/common';
import { Prisma, UserRole } from '@prisma/client';
import { PrismaService } from '../../config/prisma.service';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByMobile(mobile: string) {
    return this.prisma.user.findUnique({ where: { mobile } });
  }

  create(data: Prisma.UserCreateInput) {
    return this.prisma.user.create({ data });
  }

  upsertByMobile(data: { name: string; mobile: string; role?: UserRole }) {
    return this.prisma.user.upsert({
      where: { mobile: data.mobile },
      create: {
        name: data.name,
        mobile: data.mobile,
        role: data.role ?? UserRole.VENDOR,
      },
      update: {
        name: data.name,
      },
    });
  }
}
