/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common';
import * as winston from 'winston';
import 'winston-daily-rotate-file';
import { RequestContextService } from '../context';

@Injectable()
export class LoggerService {
  private logger: winston.Logger;

  constructor(private readonly requestContextService: RequestContextService) {
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp({
          format: 'YYYY-MM-DD HH:mm:ss',
        }),
        winston.format.errors({ stack: true }),
        winston.format.json(),
        winston.format.prettyPrint(),
      ),
      defaultMeta: { service: 'api-rpg' },
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple(),
          ),
        }),

        new winston.transports.DailyRotateFile({
          filename: 'logs/error-%DATE%.log',
          datePattern: 'YYYY-MM-DD',
          level: 'error',
          maxSize: '20m',
          maxFiles: '14d',
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          ),
        }),

        new winston.transports.DailyRotateFile({
          filename: 'logs/combined-%DATE%.log',
          datePattern: 'YYYY-MM-DD',
          maxSize: '20m',
          maxFiles: '14d',
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          ),
        }),

        new winston.transports.DailyRotateFile({
          filename: 'logs/app-%DATE%.log',
          datePattern: 'YYYY-MM-DD',
          level: 'info',
          maxSize: '20m',
          maxFiles: '30d',
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          ),
        }),
      ],
    });
  }

  info(message: string, meta?: any): void {
    this.logger.info(message, this.enrichWithContext(meta));
  }

  error(message: string, error?: Error, meta?: any): void {
    this.logger.error(
      message,
      this.enrichWithContext({
        error: error?.message || error,
        stack: error?.stack,
        ...meta,
      }),
    );
  }

  warn(message: string, meta?: any): void {
    this.logger.warn(message, this.enrichWithContext(meta));
  }

  debug(message: string, meta?: any): void {
    this.logger.debug(message, meta);
  }

  verbose(message: string, meta?: any): void {
    this.logger.verbose(message, meta);
  }

  log(level: string, message: string, meta?: any): void {
    this.logger.log(level, message, meta);
  }

  logCharacterOperation(
    operation: string,
    characterId: string,
    userId?: string,
    details?: any,
  ): void {
    this.info(`Character ${operation}`, {
      operation,
      characterId,
      userId,
      details,
      timestamp: new Date().toISOString(),
    });
  }

  logApiRequest(
    method: string,
    url: string,
    statusCode: number,
    responseTime: number,
    meta?: any,
  ): void {
    this.info('API Request', {
      method,
      url,
      statusCode,
      responseTime,
      timestamp: new Date().toISOString(),
      ...meta,
    });
  }

  logDatabaseOperation(
    operation: string,
    table: string,
    duration?: number,
    meta?: any,
  ): void {
    this.info('Database Operation', {
      operation,
      table,
      duration,
      timestamp: new Date().toISOString(),
      ...meta,
    });
  }

  logValidationError(entity: string, errors: string[], meta?: any): void {
    this.warn('Validation Error', {
      entity,
      errors,
      timestamp: new Date().toISOString(),
      ...meta,
    });
  }

  logAuthEvent(
    event: string,
    userId?: string,
    success: boolean = true,
    meta?: any,
  ): void {
    const level = success ? 'info' : 'warn';
    this.log(level, `Authentication ${event}`, {
      event,
      userId,
      success,
      timestamp: new Date().toISOString(),
      ...meta,
    });
  }

  setContexto(context: Record<string, any>): void {
    this.requestContextService.setContextData(context);
  }

  getWinstonLogger(): winston.Logger {
    return this.logger;
  }

  private enrichWithContext(meta?: any): any {
    const contextData = this.requestContextService.getContextData();
    return {
      ...meta,
      ...contextData,
    };
  }
}
