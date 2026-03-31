import { Injectable, NotFoundException } from '@nestjs/common';
import { Customer } from '../entity/customer.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, FindOptionsWhere, Like, Repository } from 'typeorm';
import { CustomerDTO } from '../dto/customer.dto';
import { CreateCustomerDTO } from '../dto/create-customer.dto';
import { DuplicateResourceFilter } from 'src/modules/common/filter/duplicate-resource.filter';
import { NotFoundResourceFilter } from 'src/modules/common/filter/not-found-resource.filter';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
  ) {}

  //Create Customer
  async createCustomer(
    createCustomerDTO: CreateCustomerDTO,
  ): Promise<CustomerDTO> {
    const auxCustomer = await this.customerRepository.findOne({
      where: {
        person: {
          identification_number: createCustomerDTO.person.identificationNumber,
        },
      },
      relations: ['person'],
    });
    if (auxCustomer != null) {
      throw new DuplicateResourceFilter(
        'Customer',
        createCustomerDTO.person.identificationNumber,
      );
    }
    const entity = this.customerRepository.create(
      this.toCreateCustomerEntity(createCustomerDTO),
    );
    await this.customerRepository.save(entity);
    return await this.getCustomerByIdentificationNumber(
      createCustomerDTO.person.identificationNumber,
    );
  }

  //Get By Identification Number
  async getCustomerByIdentificationNumber(
    identificationNumber: string,
  ): Promise<CustomerDTO> {
    const customer = await this.customerRepository.findOne({
      where: {
        person: { identification_number: identificationNumber },
      },
      relations: ['person'],
    });

    if (!customer) {
      throw new NotFoundResourceFilter('Customer', identificationNumber);
    }

    return this.toCustomerDTO(customer);
  }

  //Get All Customers
  async getAllCustomers(filters?: {
    name?: string;
    gender?: string;
  }): Promise<CustomerDTO[]> {
    const where: FindOptionsWhere<Customer> = {};

    if (filters?.name || filters?.gender) {
      where.person = {
        ...(filters.name ? { name: Like(`%${filters.name}%`) } : {}),
        ...(filters.gender ? { gender: filters.gender } : {}),
      };
    }

    const customers = await this.customerRepository.find({
      where,
      relations: ['person'],
    });
    console.log(customers);

    const customerDTOs = customers.map((customer) =>
      this.toCustomerDTO(customer),
    );

    return customerDTOs;
  }

  //Update Customer
  async updateCustomer(
    identificationNumber: string,
    createCustomerDTO: CreateCustomerDTO,
  ): Promise<CustomerDTO> {
    //Cuando quiero actualizar un objeto con sus relaciones, es mejor usar save
    //Cuando quiero actualizar un objeto sin sus relaciones, es mejor usar update
    const auxCustomer = await this.customerRepository.findOne({
      where: {
        person: { identification_number: identificationNumber },
      },
      relations: ['person'],
    });
    if (auxCustomer == null) {
      throw new NotFoundResourceFilter('Customer', identificationNumber);
    }
    auxCustomer.state = createCustomerDTO.state;
    auxCustomer.password = createCustomerDTO.password;
    auxCustomer.person.name = createCustomerDTO.person.name;
    auxCustomer.person.gender = createCustomerDTO.person.gender;
    auxCustomer.person.address = createCustomerDTO.person.address;
    auxCustomer.person.phone = createCustomerDTO.person.phone;
    await this.customerRepository.save(auxCustomer);
    return await this.getCustomerByIdentificationNumber(
      auxCustomer.person.identification_number,
    );
  }

  //Delete Customer
  async deleteCustomer(identificationNumber: string): Promise<void> {
    const auxCustomer = await this.customerRepository.findOne({
      where: {
        person: { identification_number: identificationNumber },
      },
      relations: ['person'],
    });
    if (auxCustomer == null) {
      throw new NotFoundResourceFilter('Customer', identificationNumber);
    }
    await this.customerRepository.delete({ id: auxCustomer.id });
  }

  toCustomerDTO(customer: Customer): CustomerDTO {
    return {
      id: customer.id,
      state: customer.state,
      person: {
        id: customer.person.id,
        name: customer.person.name,
        identificationNumber: customer.person.identification_number,
      },
    };
  }

  toCreateCustomerEntity(
    createCustomerDTO: CreateCustomerDTO,
  ): DeepPartial<Customer> {
    return {
      state: createCustomerDTO.state,
      password: createCustomerDTO.password,
      person: {
        name: createCustomerDTO.person.name,
        gender: createCustomerDTO.person.gender,
        address: createCustomerDTO.person.address,
        phone: createCustomerDTO.person.phone,
        identification_number: createCustomerDTO.person.identificationNumber,
      },
    };
  }
}
