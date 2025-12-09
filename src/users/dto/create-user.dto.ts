import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

/**
 * 创建用户的数据传输对象（DTO）
 *
 * DTO 用于定义数据传输的格式和验证规则
 * 确保传入的数据符合预期格式
 */
export class CreateUserDto {
  /**
   * 用户名
   * @IsNotEmpty 验证不能为空
   * @IsString 验证必须是字符串类型
   */
  @IsNotEmpty({ message: '用户名不能为空' })
  @IsString({ message: '用户名必须是字符串' })
  username: string;

  /**
   * 邮箱
   * @IsEmail 验证必须是有效的邮箱格式
   */
  @IsNotEmpty({ message: '邮箱不能为空' })
  @IsEmail({}, { message: '邮箱格式不正确' })
  email: string;

  /**
   * 密码
   * @MinLength 验证最小长度
   */
  @IsNotEmpty({ message: '密码不能为空' })
  @IsString({ message: '密码必须是字符串' })
  @MinLength(6, { message: '密码长度至少为 6 位' })
  password: string;
}
