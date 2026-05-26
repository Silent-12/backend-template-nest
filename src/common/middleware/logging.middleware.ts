import { Injectable, NestMiddleware } from '@nestjs/common'
import { Request, Response, NextFunction } from 'express'
import { generateTraceId } from '../utils/trace-id.util.js'
import { AccessLogService } from '../../modules/access-log/access-log.service.js'

const MAX_BODY_LENGTH = 10240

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
    const requestBody = this.serializeBody(req.body)

    const originalSend = res.send
    let responseBody: string | undefined
    res.send = function (this: Response, body: unknown): Response {
      if (body !== undefined && body !== null) {
        responseBody = typeof body === 'string' ? body : JSON.stringify(body)
      }
      return originalSend.call(this, body)
    }

    // 监听响应完成事件
    res.on('finish', () => {
      const { statusCode } = res
      const duration = Date.now() - startTime

      // 异步写入数据库（不阻塞响应）
      const logData: Parameters<typeof this.accessLogService.create>[0] = {
        traceId,
        method,
        url: originalUrl,
        statusCode,
        duration,
        ip: ip || '',
      }
      if (userAgent) logData.userAgent = userAgent
      if (referer) logData.referer = referer
      if (requestBody) logData.requestBody = requestBody
      if (responseBody) logData.responseBody = responseBody.slice(0, MAX_BODY_LENGTH)
      void this.accessLogService.create(logData)
    })

    next()
  }

  /**
   * 序列化请求体为字符串
   * @description 将请求体序列化为 JSON 字符串，超长内容截断，失败返回 undefined
   * @param body 请求体原始数据
   * @returns 序列化后的字符串或 undefined
   */
  private serializeBody(body: unknown): string | undefined {
    if (body === undefined || body === null) return undefined
    try {
      const str = typeof body === 'string' ? body : JSON.stringify(body)
      return str.length > MAX_BODY_LENGTH ? str.slice(0, MAX_BODY_LENGTH) : str
    } catch {
      return undefined
    }
  }
}
