import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * JWT 认证策略
 * 
 * 用于验证 JWT token 的有效性
 * 当用户登录后，后续请求会携带 JWT token，此策略负责验证 token
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    super({
      // 从请求头中提取 JWT token
      // Authorization: Bearer <token>
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

      // 是否忽略 token 过期时间
      ignoreExpiration: false,

      // JWT 密钥，用于验证 token 签名
      secretOrKey: configService.get<string>('JWT_SECRET') || 'your-secret-key',
    });
  }

  /**
   * 验证 JWT payload（token 中携带的数据）
   * 
   * 这个方法会在 token 验证成功后自动调用
   * payload 是 token 中解码后的数据（通常包含用户 ID、用户名等）
   * 
   * @param payload JWT payload
   * @returns 用户信息，会被附加到 request.user
   */
  async validate(payload: any) {
    // 返回用户信息
    // 这个返回值会被附加到 request.user，可以在控制器中使用
    return {
      userId: payload.sub, // sub 通常是用户 ID
      username: payload.username,
    };
  }
}

