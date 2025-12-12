import { Transform } from 'class-transformer';

/**
 * 用户响应数据传输对象（DTO）
 *
 * 用于定义 API 返回的用户数据格式
 * 使用 @Transform 装饰器自动将 Date 对象转换为时间戳
 *
 * 📚 学习要点：
 * 1. @Transform 装饰器：在序列化时转换字段值
 * 2. plainToInstance：将普通对象转换为 DTO 实例（在 Service 中使用）
 * 3. excludeExtraneousValues：只返回 DTO 中定义的字段（可选）
 */
export class UserResponseDto {
  /**
   * 用户 ID
   * TypeORM 返回 number，MongoDB 返回 string
   */
  id: number | string;

  /**
   * 用户名
   */
  username: string;

  /**
   * 邮箱
   */
  email: string;

  /**
   * 创建时间
   * @Transform 装饰器会在序列化时将 Date 对象转换为时间戳（毫秒）
   *
   * 工作原理：
   * 1. value 是原始的 Date 对象
   * 2. getTime() 返回时间戳（毫秒）
   * 3. 如果 value 为 null/undefined，返回 undefined（避免错误）
   */
  @Transform(({ value }) => (value instanceof Date ? value.getTime() : value))
  createdAt: Date | number;

  /**
   * 更新时间
   * 同样使用 @Transform 转换为时间戳
   */
  @Transform(({ value }) => (value instanceof Date ? value.getTime() : value))
  updatedAt: Date | number;
}

