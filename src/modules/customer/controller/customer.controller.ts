import { Controller, Get, Param, Post, Body, Put, Delete, Query } from '@nestjs/common';
import { CustomerService } from '../service/customer.service';
import { CreateCustomerDTO } from '../dto/create-customer.dto';

@Controller('customers')
export class CustomerController {
    constructor(private readonly customerService: CustomerService) {}

    @Get()
    async getAllCustomers(
        @Query('name') name?: string,
        @Query('gender') gender?: string,
    ) {
        return this.customerService.getAllCustomers({ name, gender });
    }

    @Get(':identification')
    async getCustomerByIdentificationNumber(@Param('identification') identificationNumber: string) {
        return this.customerService.getCustomerByIdentificationNumber(identificationNumber);
    }

    @Post()
    async createCustomer(@Body() customer: CreateCustomerDTO) {
        return this.customerService.createCustomer(customer);
    }

    @Put(':identification')
    async updateCustomer(@Param('identification') identificationNumber: string, @Body() customer: CreateCustomerDTO) {
        return this.customerService.updateCustomer(identificationNumber, customer);
    }

    @Delete(':identification')
    async deleteCustomer(@Param('identification') identificationNumber: string) {
        return this.customerService.deleteCustomer(identificationNumber);
    }

}
