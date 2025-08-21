/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common';

@Injectable()
export class MockLoggerService {
  public logs: any[] = [];

  constructor() {}

  /**
   * Log an informational message
   */
  info(message: string, meta?: any): void {
    this.logs.push({
      level: 'info',
      message,
      meta,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Log an error message
   */
  error(message: string, error?: Error, meta?: any): void {
    this.logs.push({
      level: 'error',
      message,
      error,
      meta,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Log a warning message
   */
  warn(message: string, meta?: any): void {
    this.logs.push({
      level: 'warn',
      message,
      meta,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Log a debug message
   */
  debug(message: string, meta?: any): void {
    this.logs.push({
      level: 'debug',
      message,
      meta,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Log a verbose message
   */
  verbose(message: string, meta?: any): void {
    this.logs.push({
      level: 'verbose',
      message,
      meta,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Log with custom level
   */
  log(level: string, message: string, meta?: any): void {
    this.logs.push({
      level,
      message,
      meta,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Log character operations (business-specific logging)
   */
  logCharacterOperation(
    operation: string,
    characterId: string,
    userId?: string,
    details?: any,
  ): void {
    this.logs.push({
      level: 'info',
      message: `Character ${operation}`,
      operation,
      characterId,
      userId,
      details,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Log API requests
   */
  logApiRequest(
    method: string,
    url: string,
    statusCode: number,
    responseTime: number,
    meta?: any,
  ): void {
    this.logs.push({
      level: 'info',
      message: 'API Request',
      method,
      url,
      statusCode,
      responseTime,
      meta,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Log database operations
   */
  logDatabaseOperation(
    operation: string,
    table: string,
    duration?: number,
    meta?: any,
  ): void {
    this.logs.push({
      level: 'info',
      message: 'Database Operation',
      operation,
      table,
      duration,
      meta,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Log validation errors
   */
  logValidationError(entity: string, errors: string[], meta?: any): void {
    this.logs.push({
      level: 'warn',
      message: 'Validation Error',
      entity,
      errors,
      meta,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Log authentication events
   */
  logAuthEvent(
    event: string,
    userId?: string,
    success: boolean = true,
    meta?: any,
  ): void {
    const level = success ? 'info' : 'warn';
    this.logs.push({
      level,
      message: `Authentication ${event}`,
      event,
      userId,
      success,
      meta,
      timestamp: new Date().toISOString(),
    });
  }
}
