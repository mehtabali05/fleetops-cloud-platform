import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { ObservabilityService } from './observability.service';

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(private readonly observability: ObservabilityService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();
    const route = req.route?.path || req.url;

    if (route === '/metrics' || route === '/health') {
      return next.handle();
    }

    const endTimer = this.observability.httpRequestDuration.startTimer();

    return next.handle().pipe(
      tap({
        next: () => {
          const labels = {
            method: req.method,
            route,
            status_code: String(res.statusCode),
          };
          endTimer(labels);
          this.observability.httpRequestsTotal.inc(labels);
        },
        error: (err) => {
          const labels = {
            method: req.method,
            route,
            status_code: String(err?.status || 500),
          };
          endTimer(labels);
          this.observability.httpRequestsTotal.inc(labels);
        },
      }),
    );
  }
}