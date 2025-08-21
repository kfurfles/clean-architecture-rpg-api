import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthService } from './health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({
    status: 200,
    description: 'Service is healthy',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        timestamp: { type: 'string', example: '2025-08-14T17:10:47.000Z' },
        uptime: { type: 'number', example: 42.5 },
        version: { type: 'string', example: '1.0.0' },
        environment: { type: 'string', example: 'production' },
        database: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'connected' },
            type: { type: 'string', example: 'sqlite' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 503,
    description: 'Service is unhealthy',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'error' },
        timestamp: { type: 'string', example: '2025-08-14T17:10:47.000Z' },
        error: { type: 'string', example: 'Database connection failed' },
      },
    },
  })
  public async check() {
    return this.healthService.check();
  }
}
