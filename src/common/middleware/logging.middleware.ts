import { Injectable, NestMiddleware } from '@nestjs/common'
import { Request, Response, NextFunction } from 'express'
import { generateTraceId } from '../utils/trace-id.util.js'
import { AccessLogService } from '../../modules/access-log/access-log.service.js'

/**
 * 请求日志中间件
 * @description 记录所有 HTTP 请求的基本信息，异步写入数据库，不打印控制台日志
 */
@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  constructor(private readonly accessLogService: AccessLogService) {}

  /**
   * 处理请求并记录日志
   * @param req 请求对象
   * @param res 响应对象
   * @param next 下一个中间件函数
   */
  use(req: Request, res: Response, next: NextFunction): void {
    const traceId = generateTraceId()
    const { method, originalUrl, ip, headers } = req
    const startTime = Date.now()

    // 为请求添加 traceId，供后续处理使用
    req.headers['x-trace-id'] = traceId

    const userAgent = headers['user-agent'] || null
    const referer = headers['referer'] || null

    // 监听响应完成事件
    res.on('finish', () => {
      const { statusCode } = res
      const duration = Date.now() - startTime

      // 异步写入数据库（不阻塞响应）
      void this.accessLogService.create({
        traceId,
        method,
        url: originalUrl,
        statusCode,
        duration,
        ip: ip || '',
        userAgent: userAgent || undefined,
        referer: referer || undefined,
      })
    })

    next()
  }
}
