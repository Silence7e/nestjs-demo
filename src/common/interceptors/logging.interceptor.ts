import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

/**
 * 日志拦截器
 *
 * 用于记录请求和响应的日志信息
 * 方便调试和监控
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  /**
   * 拦截方法
   * @param context 执行上下文
   * @param next 下一个处理程序
   * @returns 响应流
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;
    const now = Date.now();

    // 记录请求开始日志
    this.logger.log(`${method} ${url} - Request started`);

    return next.handle().pipe(
      tap(() => {
        // 记录请求完成日志（包含耗时）
        const responseTime = Date.now() - now;
        this.logger.log(
          `${method} ${url} - Request completed in ${responseTime}ms`,
        );
      }),
    );
  }
}
