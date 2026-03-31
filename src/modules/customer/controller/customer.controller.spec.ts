import { Test, TestingModule } from '@nestjs/testing';
import { CustomerController } from './customer.controller';
import { CustomerService } from '../service/customer.service';
import { CreateCustomerDTO } from '../dto/create-customer.dto';
import { CustomerDTO } from '../dto/customer.dto';

describe('CustomerController', () => {
  let controller: CustomerController;
  let service: CustomerService;

  const mockCustomerService = {
    getAllCustomers: jest.fn(),
    getCustomerByIdentificationNumber: jest.fn(),
    createCustomer: jest.fn(),
    updateCustomer: jest.fn(),
    deleteCustomer: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomerController],
      providers: [
        {
          provide: CustomerService,
          useValue: mockCustomerService,
        },
      ],
    }).compile();

    controller = module.get<CustomerController>(CustomerController);
    service = module.get<CustomerService>(CustomerService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAllCustomers', () => {
    it('should return an array of customers', async () => {
      const result: CustomerDTO[] = [];
      jest.spyOn(service, 'getAllCustomers').mockResolvedValue(result);
      expect(await controller.getAllCustomers()).toBe(result);
    });

    it('should call getAllCustomers with filters', async () => {
      const name = 'Omar';
      const gender = 'M';
      await controller.getAllCustomers(name, gender);
      expect(service.getAllCustomers).toHaveBeenCalledWith({ name, gender });
    });
  });

  describe('getCustomerByIdentificationNumber', () => {
    it('should return a single customer', async () => {
      const result: CustomerDTO = { id: 1, state: true, person: { id: 1, name: 'test', identificationNumber: '123' } };
      jest.spyOn(service, 'getCustomerByIdentificationNumber').mockResolvedValue(result);
      expect(await controller.getCustomerByIdentificationNumber('123')).toBe(result);
    });
  });

  describe('createCustomer', () => {
    it('should create a customer', async () => {
      const customer: CreateCustomerDTO = { state: true, password: 'password', person: { name: 'test', gender: 'M', identificationNumber: '123', address: '123 Main St', phone: '555-5555' } };
      const result: CustomerDTO = { id: 1, ...customer, person: { id: 1, name: 'test', identificationNumber: '123' } };
      jest.spyOn(service, 'createCustomer').mockResolvedValue(result);
      expect(await controller.createCustomer(customer)).toBe(result);
    });
  });

  describe('updateCustomer', () => {
    it('should update a customer', async () => {
      const customer: CreateCustomerDTO = { state: true, password: 'password', person: { name: 'test', gender: 'M', identificationNumber: '123', address: '123 Main St', phone: '555-5555' } };
      const result: CustomerDTO = { id: 1, ...customer, person: { id: 1, name: 'test', identificationNumber: '123' } };
      jest.spyOn(service, 'updateCustomer').mockResolvedValue(result);
      expect(await controller.updateCustomer('123', customer)).toBe(result);
    });
  });

  describe('deleteCustomer', () => {
    it('should delete a customer', async () => {
      jest.spyOn(service, 'deleteCustomer').mockResolvedValue(undefined);
      expect(await controller.deleteCustomer('123')).toBe(undefined);
    });
  });
});
