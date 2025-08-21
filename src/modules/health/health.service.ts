import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Inject } from '@nestjs/common';
import { SQLITE_TOKEN } from '../characters/repository/characters.repository.module';

export interface HealthCheckResponse {
  status: 'ok' | 'error';
  timestamp: string;
  uptime: number;
  version: string;
  environment: string;
  database: {
    status: 'connected' | 'disconnected' | 'error';
    type: string;
  };
  error?: string;
}

@Injectable()
export class HealthService {
  private readonly startTime = Date.now();

  constructor(@Inject(SQLITE_TOKEN) private readonly dataSource: DataSource) {}

  async check(): Promise<HealthCheckResponse> {
    const timestamp = new Date().toISOString();
    const uptime = (Date.now() - this.startTime) / 1000;
    const version = process.env.VERSION || '1.0.0';
    const environment = process.env.NODE_ENV || 'development';

    try {
      const databaseStatus = await this.checkDatabase();

      return {
        status: 'ok',
        timestamp,
        uptime,
        version,
        environment,
        database: databaseStatus,
      };
    } catch (error) {
      return {
        status: 'error',
        timestamp,
        uptime,
        version,
        environment,
        database: {
          status: 'error',
          type: 'sqlite',
        },
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private async checkDatabase(): Promise<{
    status: 'connected' | 'disconnected' | 'error';
    type: string;
    message?: string;
  }> {
    try {
      if (!this.dataSource.isInitialized) {
        return {
          status: 'disconnected',
          type: 'sqlite',
        };
      }

      await this.dataSource.query('SELECT 1');

      return {
        status: 'connected',
        type: 'sqlite',
      };
    } catch (error) {
      return {
        status: 'error',
        message: (error as Error).message,
        type: 'sqlite',
      };
    }
  }
}
