import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl, ip } = req;
    const userAgent = req.get('user-agent') || '';
    const requestId = this.generateRequestId();

    // Log request start
    this.logger.log(`[${requestId}] ${method} ${originalUrl} - ${ip} - ${userAgent}`);

    const startTime = Date.now();

    // Log response when finished
    res.on('finish', () => {
      const { statusCode } = res;
      const duration = Date.now() - startTime;
      
      this.logger.log(
        `[${requestId}] ${method} ${originalUrl} - Status: ${statusCode} - Duration: ${duration}ms`,
      );
    });

    next();
  }

  private generateRequestId(): string {
    return Math.random().toString(36).substring(2, 9);
  }
}
