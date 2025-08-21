/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { LoggerService } from './logger.service';
import { RequestContextService } from '../context/request-context.service';

describe('LoggerService - setContexto', () => {
  let loggerService: LoggerService;
  let requestContextService: RequestContextService;
  let mockWinstonLogger: any;

  beforeEach(() => {
    requestContextService = new RequestContextService();

    mockWinstonLogger = {
      info: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
      verbose: jest.fn(),
      log: jest.fn(),
    };

    loggerService = new LoggerService(requestContextService);
    (loggerService as any).logger = mockWinstonLogger;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should set context and include it in logs within a request context', () => {
    const contextData = {
      correlationId: 'test-correlation-id',
      timestamp: '2024-01-01T00:00:00.000Z',
    };

    const customContext = {
      usecase: 'TestUseCase',
      operation: 'test_operation',
      userId: 'user-123',
    };

    requestContextService.run(contextData, () => {
      loggerService.setContexto(customContext);

      loggerService.info('Test message', { additional: 'data' });

      expect(mockWinstonLogger.info).toHaveBeenCalledWith('Test message', {
        additional: 'data',
        correlationId: 'test-correlation-id',
        timestamp: '2024-01-01T00:00:00.000Z',
        usecase: 'TestUseCase',
        operation: 'test_operation',
        userId: 'user-123',
      });
    });
  });

  it('should allow setting context multiple times and merge the data', () => {
    const contextData = {
      correlationId: 'test-correlation-id',
      timestamp: '2024-01-01T00:00:00.000Z',
    };

    requestContextService.run(contextData, () => {
      loggerService.setContexto({
        usecase: 'TestUseCase',
        step: 'initialization',
      });

      loggerService.setContexto({
        step: 'processing',
        userId: 'user-456',
      });

      loggerService.info('Processing started');

      expect(mockWinstonLogger.info).toHaveBeenCalledWith(
        'Processing started',
        {
          correlationId: 'test-correlation-id',
          timestamp: '2024-01-01T00:00:00.000Z',
          usecase: 'TestUseCase',
          step: 'processing',
          userId: 'user-456',
        },
      );
    });
  });

  it('should work with error logs', () => {
    const contextData = {
      correlationId: 'test-correlation-id',
      timestamp: '2024-01-01T00:00:00.000Z',
    };

    const error = new Error('Test error');

    requestContextService.run(contextData, () => {
      loggerService.setContexto({
        usecase: 'ErrorTest',
        errorType: 'validation',
      });

      loggerService.error('Error occurred', error, { field: 'name' });

      expect(mockWinstonLogger.error).toHaveBeenCalledWith('Error occurred', {
        error: 'Test error',
        stack: error.stack,
        field: 'name',
        correlationId: 'test-correlation-id',
        timestamp: '2024-01-01T00:00:00.000Z',
        usecase: 'ErrorTest',
        errorType: 'validation',
      });
    });
  });

  it('should work with character operation logs', () => {
    const contextData = {
      correlationId: 'test-correlation-id',
      timestamp: '2024-01-01T00:00:00.000Z',
    };

    requestContextService.run(contextData, () => {
      loggerService.setContexto({
        usecase: 'CreateCharacter',
        vocation: 'knight',
      });

      loggerService.logCharacterOperation('created', 'char-123', 'user-456', {
        name: 'Arthur',
        level: 1,
      });

      expect(mockWinstonLogger.info).toHaveBeenCalledWith('Character created', {
        operation: 'created',
        characterId: 'char-123',
        userId: 'user-456',
        details: {
          name: 'Arthur',
          level: 1,
        },
        timestamp: expect.any(String),
        correlationId: 'test-correlation-id',
        usecase: 'CreateCharacter',
        vocation: 'knight',
      });
    });
  });
});
