import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { generateTraceId } from '../utils/trace-id.util';

/**
 * 请求日志中间件
 * @description 记录所有 HTTP 请求的基本信息，不修改原有数据
 */
@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  /**
   * 处理请求并记录日志
   * @param req 请求对象
   * @param res 响应对象
   * @param next 下一个中间件函数
   */
  use(req: Request, res: Response, next: NextFunction): void {
    const traceId = generateTraceId();
    const { method, originalUrl, ip, headers } = req;
    const startTime = Date.now();

    // 为请求添加 traceId，供后续处理使用
    req.headers['x-trace-id'] = traceId;

    const userAgent = headers['user-agent'] || 'unknown';

    // 监听响应完成事件
    res.on('finish', () => {
      const { statusCode } = res;
      const duration = Date.now() - startTime;

      // 纯记录原则：仅记录日志，不处理原有数据
      this.logger.log(
        `[${traceId}] ${method} ${originalUrl} ${statusCode} ${duration}ms - IP: ${ip} - UA: ${userAgent}`,
      );
    });

    next();
  }
}
