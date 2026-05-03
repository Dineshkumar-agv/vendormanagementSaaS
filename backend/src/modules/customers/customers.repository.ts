import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../config/prisma.service';

@Injectable()
export class CustomersRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.CustomerUncheckedCreateInput) {
    return this.prisma.customer.create({ data });
  }

  findMany(vendorId: string) {
    return this.prisma.customer.findMany({
      where: { vendorId },
      orderBy: { name: 'asc' },
    });
  }

  findByIdForVendor(id: string, vendorId: string) {
    return this.prisma.customer.findFirst({
      where: { id, vendorId },
    });
  }

  update(id: string, vendorId: string, data: Prisma.CustomerUpdateInput) {
    return this.prisma.customer.updateMany({
      where: { id, vendorId },
      data,
    });
  }
}
