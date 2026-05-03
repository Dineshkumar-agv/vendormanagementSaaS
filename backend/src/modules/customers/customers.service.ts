import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CustomersRepository } from './customers.repository';

@Injectable()
export class CustomersService {
  constructor(private readonly customersRepository: CustomersRepository) {}

  create(vendorId: string, dto: CreateCustomerDto) {
    return this.customersRepository.create({
      vendorId,
      name: dto.name,
      mobile: dto.mobile,
      address: dto.address,
    });
  }

  findAll(vendorId: string) {
    return this.customersRepository.findMany(vendorId);
  }

  async findOne(vendorId: string, id: string) {
    const customer = await this.customersRepository.findByIdForVendor(id, vendorId);
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }

  async update(vendorId: string, id: string, dto: UpdateCustomerDto) {
    await this.findOne(vendorId, id);
    await this.customersRepository.update(id, vendorId, dto);
    return this.findOne(vendorId, id);
  }
}
