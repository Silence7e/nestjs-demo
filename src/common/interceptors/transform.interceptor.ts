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
 *
 * 🔄 功能：
 * 1. 统一包装响应格式（success, data, timestamp）
 *
 * 📚 关于 Date 转换：
 * - Date 到时间戳的转换现在由 DTO 的 @Transform 装饰器处理
 * - 使用 DTO + @Transform 的方式更精确、性能更好
 * - 示例：UserResponseDto 使用 @Transform 转换 createdAt 和 updatedAt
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
        // Date 转换由 DTO 的 @Transform 装饰器处理，这里不再转换
        return {
          success: true,
          data: data,
          timestamp: Date.now(), // 使用时间戳而不是 ISO 字符串
        };
      }),
    );
  }
}
