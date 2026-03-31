import { ArgumentsHost, BadRequestException, Catch, ExceptionFilter } from '@nestjs/common';

export class NotFoundResourceFilter extends BadRequestException{
  constructor(private readonly resourceName: string, identificationNumber: string) {
    super(`${resourceName} not found` + (identificationNumber ? ` with id ${identificationNumber}` : ''));
}
}
