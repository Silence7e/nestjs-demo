import { Injectable } from '@nestjs/common';

/**
 * 应用服务类
 *
 * @Injectable 装饰器表示这是一个可注入的服务
 * NestJS 的依赖注入系统会自动管理这个类的生命周期
 */
@Injectable()
export class AppService {
  /**
   * 返回欢迎消息
   * @returns 欢迎消息字符串
   */
  getHello(): string {
    return 'Hello World! Welcome to NestJS Demo';
  }
}
