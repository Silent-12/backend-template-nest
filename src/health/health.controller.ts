import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

/**
 * 健康检查响应接口
 */
interface HealthResponse {
  status: string;
  timestamp: string;
  uptime: number;
  memoryUsage: NodeJS.MemoryUsage;
}

/**
 * 健康检查控制器
 * @description 提供 /health 端点，用于检查服务运行状态
 */
@ApiTags('Health')
@Controller('health')
export class HealthController {
  /**
   * 获取服务健康状态
   * @returns HealthResponse 健康状态信息
   */
  @Get()
  @ApiOperation({ summary: '获取服务健康状态' })
  @ApiResponse({ status: 200, description: '服务运行正常' })
  check(): HealthResponse {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
    };
  }
}
