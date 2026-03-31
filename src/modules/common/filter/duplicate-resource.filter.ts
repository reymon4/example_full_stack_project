import { ArgumentsHost, BadRequestException, Catch, ExceptionFilter } from '@nestjs/common';


export class DuplicateResourceFilter extends BadRequestException {
  constructor(private readonly resourceName: string, identificationNumber: string) {
    super(`Duplicate ${resourceName}` + (identificationNumber ? ` with identification number ${identificationNumber}` : ''));
  }
}

