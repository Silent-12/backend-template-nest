import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  /**
   * @description 处理 GET /hello 请求，返回 hello 消息
   * @return {object} 返回包含消息体的对象
   */
  @Get('hello')
  getHello(): { message: string } {
    return this.appService.getHello();
  }

  /**
   * @description 处理 POST /hello 请求，接收请求体并返回响应
   * @param {object} body - 请求体数据
   * @param {string} body.name - 名称字段
   * @return {object} 返回包含问候消息的对象
   */
  @Post('hello')
  postHello(@Body() body: { name: string }): { message: string } {
    return this.appService.postHello(body);
  }
}
