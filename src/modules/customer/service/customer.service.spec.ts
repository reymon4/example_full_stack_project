import { Test, TestingModule } from '@nestjs/testing';
import { CustomerService } from './customer.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Customer } from '../entity/customer.entity';
import { FindOptionsWhere, Like, Repository } from 'typeorm';
import { CreateCustomerDTO } from '../dto/create-customer.dto';
import { DuplicateResourceFilter } from 'src/modules/common/filter/duplicate-resource.filter';
import { NotFoundResourceFilter } from 'src/modules/common/filter/not-found-resource.filter';

describe('CustomerService', () => {
  let service: CustomerService;
  let repository: Repository<Customer>;

  const mockCustomerRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomerService,
        {
          provide: getRepositoryToken(Customer),
          useValue: mockCustomerRepository,
        },
      ],
    }).compile();

    service = module.get<CustomerService>(CustomerService);
    repository = module.get<Repository<Customer>>(getRepositoryToken(Customer));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createCustomer', () => {
    it('should create a customer', async () => {
      const createCustomerDTO: CreateCustomerDTO = { state: true, password: 'password', person: { name: 'test', gender: 'M', identificationNumber: '123', address: '123 Main St', phone: '555-5555' } };
      const customerEntity = { id: 1, person: { id: 1, identification_number: '123' }, ...createCustomerDTO };

      mockCustomerRepository.findOne.mockResolvedValue(null);
      mockCustomerRepository.create.mockReturnValue(customerEntity);
      mockCustomerRepository.save.mockResolvedValue(customerEntity);
      jest.spyOn(service, 'getCustomerByIdentificationNumber').mockResolvedValue({ id: 1, state: true, person: { id: 1, name: 'test', identificationNumber: '123' } });

      const result = await service.createCustomer(createCustomerDTO);
      expect(result).toBeDefined();
      expect(mockCustomerRepository.findOne).toHaveBeenCalledWith({
        where: { person: { identification_number: '123' } },
        relations: ['person'],
      });
      expect(mockCustomerRepository.create).toHaveBeenCalled();
      expect(mockCustomerRepository.save).toHaveBeenCalledWith(customerEntity);
    });

    it('should throw DuplicateResourceFilter if customer exists', async () => {
      const createCustomerDTO: CreateCustomerDTO = { state: true, password: 'password', person: { name: 'test', gender: 'M', identificationNumber: '123', address: '123 Main St', phone: '555-5555' } };
      mockCustomerRepository.findOne.mockResolvedValue({});
      await expect(service.createCustomer(createCustomerDTO)).rejects.toThrow(DuplicateResourceFilter);
    });
  });

  describe('getCustomerByIdentificationNumber', () => {
    it('should return a customer', async () => {
      const customer = { id: 1, state: true, person: { id: 1, name: 'test', identification_number: '123' } };
      mockCustomerRepository.findOne.mockResolvedValue(customer);
      const result = await service.getCustomerByIdentificationNumber('123');
      expect(result).toEqual({ id: 1, state: true, person: { id: 1, name: 'test', identificationNumber: '123' } });
    });

    it('should throw NotFoundResourceFilter if customer not found', async () => {
      mockCustomerRepository.findOne.mockResolvedValue(null);
      await expect(service.getCustomerByIdentificationNumber('123')).rejects.toThrow(NotFoundResourceFilter);
    });
  });

  describe('getAllCustomers', () => {
    it('should return an array of customers with filters', async () => {
      const customers = [{ id: 1, state: true, person: { id: 1, name: 'Omar', gender: 'M', identification_number: '123' } }];
      mockCustomerRepository.find.mockResolvedValue(customers);

      const result = await service.getAllCustomers({ name: 'Omar', gender: 'M' });

      const where: FindOptionsWhere<Customer> = {
        person: {
          name: Like('%Omar%'),
          gender: 'M',
        },
      };
      expect(repository.find).toHaveBeenCalledWith({ where, relations: ['person'] });
      expect(result).toHaveLength(1);
    });

    it('should return all customers if no filters are provided', async () => {
        const customers = [
            { id: 1, state: true, person: { id: 1, name: 'Omar', gender: 'M', identification_number: '123' } },
            { id: 2, state: true, person: { id: 2, name: 'Ana', gender: 'F', identification_number: '456' } }
        ];
        mockCustomerRepository.find.mockResolvedValue(customers);

        const result = await service.getAllCustomers({});

        expect(repository.find).toHaveBeenCalledWith({ where: {}, relations: ['person'] });
        expect(result).toHaveLength(2);
    });
  });

  describe('updateCustomer', () => {
    it('should update a customer', async () => {
        const identificationNumber = '123';
        const createCustomerDTO: CreateCustomerDTO = { state: false, password: 'newpassword', person: { name: 'test updated', gender: 'F', identificationNumber: '123', address: '456 Main St', phone: '555-1234' } };
        const existingCustomer = { id: 1, state: true, password: 'password', person: { id: 1, name: 'test', gender: 'M', identification_number: '123', address: '123 Main St', phone: '555-5555' } };

        mockCustomerRepository.findOne.mockResolvedValue(existingCustomer);
        mockCustomerRepository.save.mockResolvedValue({ ...existingCustomer, ...createCustomerDTO });
        jest.spyOn(service, 'getCustomerByIdentificationNumber').mockResolvedValue({ id: 1, state: false, person: { id: 1, name: 'test updated', identificationNumber: '123' } });

        const result = await service.updateCustomer(identificationNumber, createCustomerDTO);

        expect(mockCustomerRepository.findOne).toHaveBeenCalledWith({ where: { person: { identification_number: identificationNumber } }, relations: ['person'] });
        expect(mockCustomerRepository.save).toHaveBeenCalled();
        expect(result.state).toBe(false);
        expect(result.person.name).toBe('test updated');
    });

    it('should throw NotFoundResourceFilter if customer to update is not found', async () => {
        mockCustomerRepository.findOne.mockResolvedValue(null);
        const createCustomerDTO: CreateCustomerDTO = { state: true, password: 'password', person: { name: 'test', gender: 'M', identificationNumber: '123', address: '123 Main St', phone: '555-5555' } };
        await expect(service.updateCustomer('123', createCustomerDTO)).rejects.toThrow(NotFoundResourceFilter);
    });
  });

  describe('deleteCustomer', () => {
    it('should delete a customer', async () => {
        const existingCustomer = { id: 1, person: { identification_number: '123' } };
        mockCustomerRepository.findOne.mockResolvedValue(existingCustomer);
        mockCustomerRepository.delete.mockResolvedValue(undefined);

        await service.deleteCustomer('123');

        expect(mockCustomerRepository.findOne).toHaveBeenCalledWith({ where: { person: { identification_number: '123' } }, relations: ['person'] });
        expect(mockCustomerRepository.delete).toHaveBeenCalledWith({ id: existingCustomer.id });
    });

    it('should throw NotFoundResourceFilter if customer to delete is not found', async () => {
        mockCustomerRepository.findOne.mockResolvedValue(null);
        await expect(service.deleteCustomer('123')).rejects.toThrow(NotFoundResourceFilter);
    });
  });
});
