import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    let message =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';

    // Handle Drizzle / Postgres Errors
    if (exception.code === '23505') { // Unique constraint violation
      status = HttpStatus.CONFLICT;
      const detail = exception.detail || '';
      const match = detail.match(/\(([^)]+)\)=\(([^)]+)\)/);
      if (match) {
        message = `${match[1].charAt(0).toUpperCase() + match[1].slice(1)} '${match[2]}' already exists.`;
      } else {
        message = 'A record with this information already exists.';
      }
    } else if (exception.code === '23503') { // Foreign key violation
      status = HttpStatus.BAD_REQUEST;
      message = 'This operation cannot be completed because it depends on another record that does not exist or is still in use.';
    } else if (exception.body?.code && exception.statusCode) { // Better Auth APIError
      status = exception.statusCode;
      message = exception.body.message || exception.body.code;
    }

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message: typeof message === 'object' ? (message as any).message || (message as any).error : message,
      error: typeof message === 'object' ? (message as any).error : (status === 500 ? 'Internal Server Error' : 'Bad Request'),
    };

    // Log the error for production monitoring
    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url} ${status} - Error: ${JSON.stringify(exception)}`,
      );
    } else {
      this.logger.warn(
        `${request.method} ${request.url} ${status} - Message: ${JSON.stringify(message)}`,
      );
    }

    response.status(status).json(errorResponse);
  }
}
