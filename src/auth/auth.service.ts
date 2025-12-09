import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';

/**
 * 认证服务
 *
 * 负责处理用户认证相关的业务逻辑
 * 包括用户验证、JWT token 生成等
 */
@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * 验证用户凭证
   * @param username 用户名
   * @param password 密码
   * @returns 用户信息（如果验证成功），否则返回 null
   */
  async validateUser(username: string, password: string): Promise<any> {
    // 根据用户名查找用户
    const user = await this.usersService.findByUsername(username);

    if (!user) {
      return null;
    }

    // 使用 bcrypt 比较密码
    // compare 方法会比较明文密码和加密后的密码是否匹配
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return null;
    }

    // 验证成功，返回用户信息（排除密码）
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...result } = user;
    return result;
  }

  /**
   * 用户登录
   * @param loginDto 登录数据传输对象
   * @returns 包含 access_token 的对象
   */
  async login(loginDto: LoginDto) {
    // 验证用户凭证
    console.log('loginDto', loginDto);
    const user = await this.validateUser(loginDto.username, loginDto.password);

    if (!user) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    // 生成 JWT payload（token 中携带的数据）
    const payload = {
      username: user.username,
      sub: user.id, // sub 是 JWT 标准字段，通常用于存储用户 ID
    };

    // 生成 JWT token
    // sign 方法会根据 payload 和密钥生成 token
    const access_token = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '7d',
    });

    return {
      access_token, // 返回 token，客户端需要保存此 token
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    };
  }

  /**
   * 验证 JWT token（可选，通常由守卫自动处理）
   * @param token JWT token
   * @returns token 解码后的 payload
   */
  async verifyToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch (error) {
      throw new UnauthorizedException('无效的 token');
    }
  }
}
