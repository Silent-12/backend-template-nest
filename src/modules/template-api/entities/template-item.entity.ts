import { Entity, Column, PrimaryGeneratedColumn, BeforeInsert, BeforeUpdate } from 'typeorm'
import dayjs from 'dayjs'

/**
 * 模板条目实体
 * @description 模板数据实体，用于演示 CRUD 操作，支持后续复制改名为新业务模块使用
 */
@Entity('template_items')
export class TemplateItem {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number

  @Column({ length: 255 })
  name: string

  @Column({ length: 500, nullable: true })
  description: string

  @Column({ length: 50, default: 'active' })
  status: string

  @Column({ type: 'int', default: 0 })
  priority: number

  @Column({ type: 'boolean', default: true })
  isEnabled: boolean

  @Column({ type: 'int' })
  createdAt: number

  @Column({ type: 'int' })
  updatedAt: number

  @BeforeInsert()
  setCreatedAt(): void {
    const now = dayjs().unix()
    this.createdAt = now
    this.updatedAt = now
  }

  @BeforeUpdate()
  setUpdatedAt(): void {
    this.updatedAt = dayjs().unix()
  }
}
