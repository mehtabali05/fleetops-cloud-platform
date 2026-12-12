import { Controller, Get, Res, ServiceUnavailableException } from '@nestjs/common';
import { Response } from 'express';
import { ObservabilityService } from './observability.service';

@Controller()
export class ObservabilityController {
  constructor(private readonly observability: ObservabilityService) {}

  @Get('health')
  healthCheck() {
    // If you have a Drizzle DB provider injected, optionally run `SELECT 1` here
    // and throw ServiceUnavailableException if the DB connection fails.
    return {
      status: 'ok',
      service: 'fleetops-be',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }

  @Get('metrics')
  async metrics(@Res() res: Response) {
    res.setHeader('Content-Type', this.observability.getContentType());
    res.send(await this.observability.getMetrics());
  }
}