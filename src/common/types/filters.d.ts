/**
 * 统一异常响应接口
 */
export interface ErrorResponse {
  // 错误状态码
  code: number
  // 错误时间戳
  timestamp: string
  // 错误路径
  path: string
  // 错误消息
  message: string
  // 错误跟踪ID
  traceId: string
}
