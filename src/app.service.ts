import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  /**
   * @description 返回 GET /hello 的响应消息
   * @return {object} 返回包含消息体的对象
   */
  getHello(): { message: string } {
    return { message: 'Hello World! This is a GET request.' };
  }

  /**
   * @description 处理 POST /hello 请求，根据传入的 name 返回个性化问候
   * @param {object} body - 请求体数据
   * @param {string} body.name - 用户传入的名称
   * @return {object} 返回包含问候消息的对象
   */
  postHello(body: { name: string }): { message: string } {
    if (!body || !body.name) {
      return { message: 'Hello! Please provide a name in the request body.' };
    }
    return { message: `Hello ${body.name}! This is a POST request.` };
  }
}
