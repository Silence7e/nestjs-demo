import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

/**
 * 日志中间件
 * 
 * 中间件在路由处理器之前执行
 * 可以用于记录请求信息、修改请求/响应对象等
 * 
 * 使用方式：在 app.module.ts 中配置
 */
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  /**
   * 中间件处理方法
   * @param req 请求对象
   * @param res 响应对象
   * @param next 下一个中间件或路由处理器
   */
  use(req: Request, res: Response, next: NextFunction) {
    // 记录请求信息
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);

    // 调用 next() 继续处理请求
    next();
  }
}

