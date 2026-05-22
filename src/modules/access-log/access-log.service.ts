import { Injectable, Logger } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { AccessLog } from './entities/access-log.entity.js'

/**
 * 访问日志服务
 * @description 提供 HTTP 请求日志的持久化写入能力，异步非阻塞操作
 */
@Injectable()
export class AccessLogService {
  private readonly logger = new Logger(AccessLogService.name)

  constructor(
    @InjectRepository(AccessLog)
    private readonly accessLogRepository: Repository<AccessLog>,
  ) {}

  /**
   * 创建访问日志记录
   * @description 异步写入数据库，失败仅记录错误日志，不抛出异常
   * @param data 访问日志数据（不含 id 和 createdAt）
   */
  async create(data: {
    traceId: string
    method: string
    url: string
    statusCode: number
    duration: number
    ip: string
    userAgent?: string
    referer?: string
    requestBody?: string
    responseBody?: string
  }): Promise<void> {
    try {
      const log = this.accessLogRepository.create(data)
      await this.accessLogRepository.insert(log)
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      this.logger.error(`Failed to write access log: ${message}`)
    }
  }
}
