import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { generateTraceId } from '../utils/trace-id.util';

/**
 * 统一异常响应接口
 */
interface ErrorResponse {
  statusCode: number;
  timestamp: string;
  path: string;
  message: string;
  traceId: string;
}

/**
 * 所有异常过滤器
 * @description 捕获所有未被处理的异常，返回统一的错误响应格式
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  /**
   * 捕获并处理所有异常
   * @param exception 异常对象
   * @param host 参数宿主
   */
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const traceId = generateTraceId();
    const status = HttpStatus.INTERNAL_SERVER_ERROR;

    const message = exception instanceof Error ? exception.message : '未知错误';
    const stack = exception instanceof Error ? exception.stack : '';

    // 内部记录详细错误信息（包含堆栈）
    this.logger.error(`[${traceId}] Unhandled Exception: ${message} at ${request.url}`, stack);

    // 对外返回统一错误响应（不暴露详细错误）
    const errorResponse: ErrorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: '服务器内部错误',
      traceId,
    };

    response.status(status).json(errorResponse);
  }
}
