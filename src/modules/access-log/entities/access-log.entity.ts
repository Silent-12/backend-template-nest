import { Entity, Column, Index, PrimaryGeneratedColumn, BeforeInsert } from 'typeorm'
import dayjs from 'dayjs'

/**
 * 访问日志实体
 * @description 记录所有 HTTP 请求的访问信息，用于生产环境请求审计与性能分析
 */
@Entity('access_logs')
@Index('idx_created_at', ['createdAt'])
@Index('idx_status_code', ['statusCode'])
@Index('idx_trace_id', ['traceId'])
export class AccessLog {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number

  @Column({ length: 255 })
  traceId: string

  @Column({ length: 255 })
  method: string

  @Column({ length: 255 })
  url: string

  @Column({ type: 'int' })
  statusCode: number

  @Column({ type: 'int' })
  duration: number

  @Column({ length: 255 })
  ip: string

  @Column({ length: 255, nullable: true })
  userAgent: string

  @Column({ length: 255, nullable: true })
  referer: string

  @Column({ type: 'longtext', nullable: true })
  requestBody: string

  @Column({ type: 'longtext', nullable: true })
  responseBody: string

  @Column({ type: 'int' })
  createdAt: number

  @BeforeInsert()
  setCreatedAt(): void {
    this.createdAt = dayjs().unix()
  }
}
