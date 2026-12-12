import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ObservabilityController } from './observability.controller';
import { ObservabilityService } from './observability.service';
import { MetricsInterceptor } from './metrics.interceptor';

@Module({
  controllers: [ObservabilityController],
  providers: [
    ObservabilityService,
    { provide: APP_INTERCEPTOR, useClass: MetricsInterceptor },
  ],
})
export class ObservabilityModule {}