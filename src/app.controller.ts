import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

/**
 * 应用根控制器
 *
 * @Controller 装饰器定义路由前缀
 * 如果不指定参数，则使用空字符串作为前缀
 * 这里没有指定前缀，所以路由是根路径
 */
@Controller()
export class AppController {
  // 依赖注入：通过构造函数注入 AppService
  // NestJS 会自动创建 AppService 实例并注入
  constructor(private readonly appService: AppService) {}

  /**
   * GET 请求处理器
   * @Get() 装饰器定义 GET 路由
   * 访问路径：GET /
   */
  @Get()
  getHello(): string {
    // 调用服务层的方法
    return this.appService.getHello();
  }

  /**
   * 健康检查端点
   * 用于检查应用是否正常运行
   * 访问路径：GET /health
   */
  @Get('health')
  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      message: 'Application is running',
    };
  }
}
