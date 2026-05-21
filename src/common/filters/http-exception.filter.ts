import { ExceptionFilter, Catch, ArgumentsHost, Logger } from '@nestjs/common'
import { Request, Response } from 'express'
import { createErrorResponse } from '../utils/error-response.util.js'
import { generateTraceId } from '../utils/trace-id.util.js'

/**
 * HTTP 异常过滤器
 * @description 捕获 HTTP 异常，返回统一的错误响应格式
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name)

  /**
   * 捕获并处理 HTTP 异常
   * @param exception 异常对象
   * @param host 参数宿主
   */
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()

    const traceId = generateTraceId()
    let status = 500
    let message = '服务器内部错误'

    if (exception instanceof Error) {
      const httpException = exception as Error & {
        getStatus?: () => number
        getMessage?: () => string
        response?: unknown
      }

      if (typeof httpException.getStatus === 'function') {
        status = httpException.getStatus()
      }

      if (typeof httpException.getMessage === 'function') {
        message = httpException.getMessage()
      } else {
        message = httpException.message
      }

      // 内部记录详细错误信息（包含 traceId）
      this.logger.error(`[${traceId}] HTTP Exception: ${message} at ${request.url}`, exception.stack)
    }

    const errorResponse = createErrorResponse(status, message || '请求处理失败', request.url)
    response.status(status).json(errorResponse)
  }
}
