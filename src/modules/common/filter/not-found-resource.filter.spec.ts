import { NotFoundResourceFilter } from './not-found-resource.filter';
import { BadRequestException } from '@nestjs/common';

describe('NotFoundResourceFilter', () => {
  it('should be defined', () => {
    expect(new NotFoundResourceFilter('Test', '123')).toBeDefined();
  });

  it('should create an exception with a specific message', () => {
    const resourceName = 'Customer';
    const id = '12345';
    const exception = new NotFoundResourceFilter(resourceName, id);
    expect(exception.message).toEqual(
      `${resourceName} not found with id ${id}`,
    );
    expect(exception).toBeInstanceOf(BadRequestException);
    expect(exception.getStatus()).toBe(400);
  });

  it('should create an exception without an id', () => {
    const resourceName = 'User';
    const exception = new NotFoundResourceFilter(resourceName, '');
    expect(exception.message).toEqual(`${resourceName} not found`);
    expect(exception).toBeInstanceOf(BadRequestException);
  });
});

