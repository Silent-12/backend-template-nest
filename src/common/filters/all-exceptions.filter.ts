import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus } from '@nestjs/common'
import { Request, Response } from 'express'
import { createErrorResponse } from '../utils/error-response.util.js'

/**
 * 所有异常过滤器
 * @description 捕获所有未被处理的异常，返回统一的错误响应格式
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  /**
   * 捕获并处理所有异常
   * @param exception 异常对象
   * @param host 参数宿主
   */
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()

    // 放行指定路径，直接响应 204 ,避免日志噪音
    const allowedPaths = ['/favicon.ico', '/']
    if (allowedPaths.includes(request.url)) {
      response.status(HttpStatus.NO_CONTENT).end()
      return
    }

    const status = HttpStatus.INTERNAL_SERVER_ERROR
    const errorResponse = createErrorResponse(status, '服务器内部错误', request.url)
    response.status(status).json(errorResponse)
  }
}
