import { ApiProperty } from '@nestjs/swagger'

/**
 * 统一响应 DTO
 * @description 所有接口的成功和错误响应都使用相同结构，通过泛型 data 字段支持任意数据格式
 */
export class ApiResponseDto<T = unknown> {
  @ApiProperty({ description: '状态码', example: 200 })
  code: number

  @ApiProperty({ description: '消息', example: '成功' })
  message: string

  @ApiProperty({ description: '响应数据' })
  data: T

  @ApiProperty({ description: '时间戳' })
  timestamp: string

  constructor(code: number, message: string, data: T) {
    this.code = code
    this.message = message
    this.data = data
    this.timestamp = new Date().toISOString()
  }
}
