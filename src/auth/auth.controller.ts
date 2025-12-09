import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

/**
 * 认证控制器
 *
 * 处理认证相关的 HTTP 请求
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * 用户登录
   *
   * @UseGuards(LocalAuthGuard) 使用本地认证守卫
   * 守卫会自动调用 LocalStrategy 的 validate 方法验证用户名和密码
   *
   * @Request() 装饰器获取请求对象
   * request.user 包含验证后的用户信息（由守卫设置）
   *
   * 访问路径：POST /api/auth/login
   */
  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Request() req, @Body() loginDto: LoginDto) {
    // 调用认证服务生成 JWT token
    // req.user 是由 LocalAuthGuard 设置的，包含验证后的用户信息
    return this.authService.login(loginDto);
  }

  /**
   * 获取当前用户信息（需要认证）
   *
   * @UseGuards(JwtAuthGuard) 使用 JWT 认证守卫
   * 访问路径：GET /api/auth/profile
   * 需要在请求头中携带：Authorization: Bearer <token>
   */
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Request() req) {
    // req.user 是由 JwtAuthGuard 设置的，包含 token 中的用户信息
    return req.user;
  }
}
