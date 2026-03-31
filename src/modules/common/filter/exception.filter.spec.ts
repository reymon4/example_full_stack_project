import { AllExceptionsFilter } from './exception.filter';
import { HttpAdapterHost } from '@nestjs/core';
import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ArgumentsHost } from '@nestjs/common';

describe('AllExceptionsFilter', () => {
  let filter: AllExceptionsFilter;
  let httpAdapterHost: HttpAdapterHost;
  let logger: Logger;

  const mockHttpAdapter = {
    getRequestUrl: jest.fn(),
    reply: jest.fn(),
  };

  const mockGetResponse = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };

  const mockGetRequest = {};

  const mockCtx = {
    getResponse: () => mockGetResponse,
    getRequest: () => mockGetRequest,
  };

  const mockHost = {
    switchToHttp: () => mockCtx,
  };

  beforeEach(() => {
    httpAdapterHost = {
      httpAdapter: mockHttpAdapter as any,
    };
    filter = new AllExceptionsFilter(httpAdapterHost);
    logger = new Logger(AllExceptionsFilter.name);
    jest.spyOn(logger, 'error').mockImplementation(() => {});
    (filter as any).logger = logger;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(filter).toBeDefined();
  });

  it('should handle HttpException', () => {
    const exception = new HttpException('Test error', HttpStatus.BAD_REQUEST);
    mockHttpAdapter.getRequestUrl.mockReturnValue('/test');

    filter.catch(exception, mockHost as ArgumentsHost);

    expect(mockGetResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(mockGetResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.BAD_REQUEST,
      message: 'Test error',
      timestamp: expect.any(String),
      path: '/test',
    });
    expect(logger.error).toHaveBeenCalled();
  });

  it('should handle non-HttpException', () => {
    const exception = new Error('Generic error');
    mockHttpAdapter.getRequestUrl.mockReturnValue('/error');

    filter.catch(exception, mockHost as ArgumentsHost);

    expect(mockGetResponse.status).toHaveBeenCalledWith(
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(mockGetResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      timestamp: expect.any(String),
      path: '/error',
    });
    expect(logger.error).toHaveBeenCalled();
  });
});

