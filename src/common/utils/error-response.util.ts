import { generateTraceId } from './trace-id.util.js'
import type { ErrorResponse } from '../types/filters.js'

/**
 * 创建统一的错误响应对象
 * @description 生成标准化的错误响应格式，用于所有异常过滤器
 * @param status 错误状态码
 * @param message 错误消息
 * @param path 请求路径
 * @returns ErrorResponse 统一的错误响应对象
 */
export function createErrorResponse(status: number, message: string, path: string): ErrorResponse {
  return {
    code: status,
    timestamp: new Date().toISOString(),
    path,
    message: message || '请求处理失败',
    traceId: generateTraceId(),
  }
}
