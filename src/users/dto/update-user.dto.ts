import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { IsOptional, IsEmail, IsString, MinLength } from 'class-validator';

/**
 * 更新用户的数据传输对象（DTO）
 *
 * PartialType 会将 CreateUserDto 的所有属性变为可选
 * 这样更新时只需要传入需要修改的字段即可
 */
export class UpdateUserDto extends PartialType(CreateUserDto) {
  /**
   * 用户名（可选）
   * @IsOptional 表示此字段是可选的
   */
  @IsOptional()
  @IsString({ message: '用户名必须是字符串' })
  username?: string;

  /**
   * 邮箱（可选）
   */
  @IsOptional()
  @IsEmail({}, { message: '邮箱格式不正确' })
  email?: string;

  /**
   * 密码（可选）
   */
  @IsOptional()
  @IsString({ message: '密码必须是字符串' })
  @MinLength(6, { message: '密码长度至少为 6 位' })
  password?: string;
}
