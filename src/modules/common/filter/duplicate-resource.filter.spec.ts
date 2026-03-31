import { DuplicateResourceFilter } from './duplicate-resource.filter';
import { BadRequestException } from '@nestjs/common';

describe('DuplicateResourceFilter', () => {
  it('should be defined', () => {
    expect(new DuplicateResourceFilter('Test', '123')).toBeDefined();
  });

  it('should create an exception with a specific message', () => {
    const resourceName = 'Customer';
    const id = '12345';
    const exception = new DuplicateResourceFilter(resourceName, id);
    expect(exception.message).toEqual(
      `Duplicate ${resourceName} with identification number ${id}`,
    );
    expect(exception).toBeInstanceOf(BadRequestException);
    expect(exception.getStatus()).toBe(400);
  });

  it('should create an exception without an identification number', () => {
    const resourceName = 'User';
    const exception = new DuplicateResourceFilter(resourceName, '');
    expect(exception.message).toEqual(`Duplicate ${resourceName}`);
    expect(exception).toBeInstanceOf(BadRequestException);
  });
});

