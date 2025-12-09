import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';

/**
 * 本地认证策略（用户名密码认证）
 *
 * Passport 策略用于定义认证方式
 * LocalStrategy 用于处理用户名和密码的认证
 */
@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    // 调用父类构造函数
    // 默认情况下，passport-local 期望 username 和 password 字段
    super();
  }

  /**
   * 验证用户凭证
   * @param username 用户名
   * @param password 密码
   * @returns 用户信息（如果认证成功）
   * @throws UnauthorizedException 如果认证失败
   */
  async validate(username: string, password: string): Promise<any> {
    // 调用 AuthService 验证用户
    console.log('username', username, 'password', password);
    const user = await this.authService.validateUser(username, password);

    if (!user) {
      // 如果验证失败，抛出未授权异常
      throw new UnauthorizedException('用户名或密码错误');
    }

    // 返回用户信息，这个返回值会被附加到 request.user
    return user;
  }
}
