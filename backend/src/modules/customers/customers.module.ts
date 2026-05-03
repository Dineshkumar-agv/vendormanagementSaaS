import { Module } from '@nestjs/common';
import { PrismaService } from '../../config/prisma.service';
import { CustomersController } from './customers.controller';
import { CustomersRepository } from './customers.repository';
import { CustomersService } from './customers.service';

@Module({
  controllers: [CustomersController],
  providers: [CustomersService, CustomersRepository, PrismaService],
  exports: [CustomersService, CustomersRepository],
})
export class CustomersModule {}
