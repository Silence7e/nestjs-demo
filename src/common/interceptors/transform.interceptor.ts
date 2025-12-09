import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/**
 * 响应转换拦截器
 *
 * 用于统一包装 API 响应格式
 * 所有成功的响应都会被包装成统一的格式
 */
@Injectable()
export class TransformInterceptor implements NestInterceptor {
  /**
   * 拦截方法
   * @param context 执行上下文
   * @param next 下一个处理程序
   * @returns 转换后的响应
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        // 统一响应格式
        return {
          success: true,
          data: data,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }
}
